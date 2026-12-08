"use client";

import {
  Button,
  Column,
  Dialog,
  Feedback,
  Row,
  Skeleton,
  Text,
  Tooltip,
  useToast,
} from "@once-ui-system/core";
import type React from "react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { mergeLabels } from "../internal/labels.js";
import { CheckoutDialog, type CheckoutDialogStatus } from "./CheckoutDialog.js";
import { type BillingLabels, defaultBillingLabels } from "./labels.js";
import type {
  BillingAdapter,
  BillingItem,
  BillingState,
  ChangePreview,
  CheckoutStart,
} from "./types.js";

/* ------------------------------------------------------------------ */
/* Labels                                                              */
/* ------------------------------------------------------------------ */

/** A partial `BillingLabels`: any group or string left out keeps its default. */
export type BillingLabelsInput = {
  [K in keyof BillingLabels]?: BillingLabels[K] extends (...args: never[]) => unknown
    ? BillingLabels[K]
    : Partial<BillingLabels[K]>;
};

const LabelsContext = createContext<BillingLabels>(defaultBillingLabels);

/** Gives every billing block below it the same labels. `BillingProvider` uses it. */
export function BillingLabelsProvider({
  labels,
  children,
}: {
  labels?: BillingLabelsInput;
  children: ReactNode;
}) {
  const parent = useContext(LabelsContext);
  const merged = useMemo(() => mergeLabels(parent, labels), [parent, labels]);
  return <LabelsContext.Provider value={merged}>{children}</LabelsContext.Provider>;
}

/** The labels in context, with a block's own `labels` prop over them. */
export function useBillingLabels(labels?: BillingLabelsInput): BillingLabels {
  const context = useContext(LabelsContext);
  return useMemo(() => mergeLabels(context, labels), [context, labels]);
}

export function errorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}

/* ------------------------------------------------------------------ */
/* Loading a record through an adapter                                  */
/* ------------------------------------------------------------------ */

/** Loads a value and keeps it current. `update` takes what a write returned, or reloads. */
export function useRecord<T>(load: (() => Promise<T>) | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const loadRef = useRef(load);
  loadRef.current = load;

  const reload = useCallback(async () => {
    const fn = loadRef.current;
    if (!fn) return null;
    try {
      const next = await fn();
      setData(next);
      setError(null);
      return next;
    } catch (e) {
      setError(e);
      return null;
    }
  }, []);

  const enabled = load !== null;
  useEffect(() => {
    if (enabled) void reload();
  }, [enabled, reload]);

  const update = useCallback(
    async (next: T | void | undefined) => {
      if (next) setData(next);
      else await reload();
    },
    [reload],
  );

  return { data, error, loading: enabled && data === null && error === null, reload, update };
}

/* ------------------------------------------------------------------ */
/* The provider                                                        */
/* ------------------------------------------------------------------ */

export interface RenderCheckoutProps {
  clientSecret: string;
  /** Call when Stripe reports the payment complete (embedded Checkout's `onComplete`). */
  onComplete: () => void;
}

/** What a purchase shows while it runs: the dialog's title and the line under it. */
export interface PurchaseSummary {
  title?: ReactNode;
  summary?: ReactNode;
}

interface ConfirmRequest {
  items: BillingItem[];
  title?: ReactNode;
  /** What the dialog says when there is nothing to preview (a cancel). */
  body?: ReactNode;
  apply: () => Promise<BillingState | void>;
  success?: ReactNode;
}

export interface BillingContextValue {
  adapter: BillingAdapter;
  billing: BillingState | null;
  error: unknown;
  loading: boolean;
  reload: () => Promise<BillingState | null>;
  /** Starts a purchase: embedded Checkout in the dialog, a redirect, or done at once. */
  purchase: (items: BillingItem[], summary?: PurchaseSummary) => Promise<void>;
  /** Shows what a change costs (when the adapter can preview), then applies it on confirm. */
  confirmChange: (request: ConfirmRequest) => void;
  /** Runs a write with a toast on failure; resolves to whether it worked. */
  run: (fn: () => Promise<BillingState | void>, success?: ReactNode) => Promise<boolean>;
  busy: boolean;
  canManage: boolean;
}

const BillingContext = createContext<BillingContextValue | null>(null);

export interface BillingProviderProps {
  adapter: BillingAdapter;
  labels?: BillingLabelsInput;
  /**
   * Mounts Stripe's embedded Checkout for a session's client secret. Stack's
   * billing slice passes its `CheckoutEmbed`. Without it a `clientSecret`
   * answer shows an error, so pair an adapter that returns one with this.
   */
  renderCheckout?: (props: RenderCheckoutProps) => ReactNode;
  /** Called after a purchase or change goes through, once billing has reloaded. */
  onChange?: (billing: BillingState | null) => void;
  children: ReactNode;
}

/**
 * Loads billing once for every block below it and owns the two dialogs the
 * blocks open: the checkout (`CheckoutDialog` around the app's embedded
 * form) and the confirmation that shows what a change costs.
 */
export function BillingProvider({ labels, ...props }: BillingProviderProps) {
  return (
    <BillingLabelsProvider labels={labels}>
      <BillingProviderInner {...props} />
    </BillingLabelsProvider>
  );
}

type CheckoutState = {
  open: boolean;
  status: CheckoutDialogStatus;
  clientSecret?: string;
  error?: string;
  title?: ReactNode;
  summary?: ReactNode;
  items: BillingItem[];
};

function BillingProviderInner({
  adapter,
  renderCheckout,
  onChange,
  children,
}: Omit<BillingProviderProps, "labels">) {
  const labels = useBillingLabels();
  const { addToast } = useToast();
  const record = useRecord<BillingState>(() => adapter.getBilling());
  const [busy, setBusy] = useState(false);
  const [checkout, setCheckout] = useState<CheckoutState>({
    open: false,
    status: "loading",
    items: [],
  });
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  const reload = record.reload;
  const afterChange = useCallback(async () => {
    const next = await reload();
    onChange?.(next);
  }, [reload, onChange]);

  const run = useCallback(
    async (fn: () => Promise<BillingState | void>, success?: ReactNode) => {
      setBusy(true);
      try {
        const next = await fn();
        if (next) {
          await record.update(next);
          onChange?.(next);
        } else await afterChange();
        if (success) addToast({ tone: "success", message: success });
        return true;
      } catch (error) {
        addToast({ tone: "danger", message: errorMessage(error, labels.common.failed) });
        return false;
      } finally {
        setBusy(false);
      }
    },
    [addToast, afterChange, labels.common.failed, onChange, record.update],
  );

  const start = useCallback(
    async (items: BillingItem[]): Promise<CheckoutStart> => {
      const only = items.length === 1 ? items[0] : null;
      if (only?.kind === "credits" && adapter.buyCredits) return adapter.buyCredits(only.packKey);
      if (!adapter.startCheckout) throw new Error(labels.checkout.noEmbed);
      return adapter.startCheckout(items);
    },
    [adapter, labels.checkout.noEmbed],
  );

  const purchase = useCallback(
    async (items: BillingItem[], summary?: PurchaseSummary) => {
      setCheckout({ open: true, status: "loading", items, ...summary });
      try {
        const result = await start(items);
        if ("url" in result) {
          window.location.assign(result.url);
          return;
        }
        if ("completed" in result) {
          setCheckout((c) => ({ ...c, status: "complete" }));
          await afterChange();
          return;
        }
        if (!renderCheckout) {
          setCheckout((c) => ({ ...c, status: "error", error: labels.checkout.noEmbed }));
          return;
        }
        setCheckout((c) => ({ ...c, status: "ready", clientSecret: result.clientSecret }));
      } catch (error) {
        setCheckout((c) => ({
          ...c,
          status: "error",
          error: errorMessage(error, labels.common.failed),
        }));
      }
    },
    [afterChange, labels.checkout.noEmbed, labels.common.failed, renderCheckout, start],
  );

  const onComplete = useCallback(() => {
    setCheckout((c) => ({ ...c, status: "complete" }));
    void afterChange();
  }, [afterChange]);

  const value = useMemo<BillingContextValue>(
    () => ({
      adapter,
      billing: record.data,
      error: record.error,
      loading: record.loading,
      reload,
      purchase,
      confirmChange: setConfirm,
      run,
      busy,
      canManage: record.data?.canManage !== false,
    }),
    [adapter, record.data, record.error, record.loading, reload, purchase, run, busy],
  );

  return (
    <BillingContext.Provider value={value}>
      {children}
      <CheckoutDialog
        open={checkout.open}
        onClose={() => setCheckout((c) => ({ ...c, open: false, clientSecret: undefined }))}
        title={checkout.title}
        summary={checkout.summary}
        status={checkout.status}
        error={checkout.error}
        onRetry={() => void purchase(checkout.items, checkout)}
      >
        {checkout.status === "ready" && checkout.clientSecret && renderCheckout
          ? renderCheckout({ clientSecret: checkout.clientSecret, onComplete })
          : null}
      </CheckoutDialog>
      {confirm && (
        <ConfirmChangeDialog
          request={confirm}
          adapter={adapter}
          busy={busy}
          onClose={() => setConfirm(null)}
          onConfirm={async () => {
            const ok = await run(confirm.apply, confirm.success ?? labels.change.changed);
            if (ok) setConfirm(null);
          }}
        />
      )}
    </BillingContext.Provider>
  );
}

function ConfirmChangeDialog({
  request,
  adapter,
  busy,
  onClose,
  onConfirm,
}: {
  request: ConfirmRequest;
  adapter: BillingAdapter;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const labels = useBillingLabels();
  const preview = useRecord<ChangePreview>(
    adapter.previewChange && request.items.length > 0
      ? () => adapter.previewChange!(request.items)
      : null,
  );
  const money = (amount: number) => labels.formatMoney(amount, preview.data?.currency ?? "usd");
  return (
    <Dialog
      open
      onClose={onClose}
      title={request.title ?? labels.change.title}
      closeLabel={labels.common.close}
      maxWidth="32rem"
      footer={
        <Row fillWidth gap="8" horizontal="end">
          <Button variant="tertiary" onClick={onClose} disabled={busy}>
            {labels.common.cancel}
          </Button>
          <Button
            onClick={onConfirm}
            loading={busy}
            disabled={preview.loading || Boolean(preview.error)}
            data-agent-confirm
          >
            {labels.change.confirm}
          </Button>
        </Row>
      }
    >
      {preview.loading && (
        <Column gap="8" aria-busy="true" aria-label={labels.common.loading}>
          <Skeleton shape="line" size="m" />
          <Skeleton shape="line" size="m" />
        </Column>
      )}
      {Boolean(preview.error) && (
        <Feedback tone="danger" description={errorMessage(preview.error, labels.common.failed)} />
      )}
      {preview.data && (
        <Column fillWidth gap="12">
          {preview.data.scheduledAt ? (
            <Text as="p" textVariant="body-default-m" onBackground="neutral-medium">
              {labels.change.scheduledAt(labels.formatDate(preview.data.scheduledAt))}
            </Text>
          ) : (
            <Column fillWidth>
              {preview.data.lines.map((line, index) => (
                <Row
                  key={line.label}
                  fillWidth
                  horizontal="between"
                  gap="16"
                  paddingY="8"
                  borderTop={index > 0 ? "neutral-alpha-weak" : undefined}
                  textVariant="body-default-s"
                  onBackground="neutral-medium"
                >
                  <Text>{line.label}</Text>
                  <Text>{money(line.amount)}</Text>
                </Row>
              ))}
              <Row
                fillWidth
                horizontal="between"
                paddingY="8"
                borderTop="neutral-alpha-medium"
                textVariant="label-strong-m"
              >
                <Text>{labels.change.dueNow}</Text>
                <Text>{money(preview.data.dueNow)}</Text>
              </Row>
            </Column>
          )}
          {preview.data.next && (
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              {labels.change.next(labels.formatDate(preview.data.next.at))}:{" "}
              {money(preview.data.next.amount)}
            </Text>
          )}
        </Column>
      )}
      {!preview.data && !preview.loading && !preview.error && request.body && (
        <Text as="p" textVariant="body-default-m" onBackground="neutral-medium">
          {request.body}
        </Text>
      )}
    </Dialog>
  );
}

/** The billing in context. Every billing block reads it; throws outside `BillingProvider`. */
export function useBilling(): BillingContextValue {
  const context = useContext(BillingContext);
  if (!context) throw new Error("useBilling needs a <BillingProvider> above it.");
  return context;
}

/** True when a block sits under a `BillingProvider`. */
export function useHasBilling() {
  return useContext(BillingContext) !== null;
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/** A raised panel with a title row, as every billing block draws itself. */
export function BillingPanel({
  title,
  info,
  action,
  children,
  ...rest
}: {
  title: ReactNode;
  /** A short fact beside the title, behind an info icon. */
  info?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
} & React.ComponentProps<typeof Column>) {
  return (
    <Column
      as="section"
      fillWidth
      background="surface"
      border
      radius="l"
      padding="24"
      gap="16"
      {...rest}
    >
      <Row fillWidth horizontal="between" vertical="center" gap="12">
        <Row gap="8" vertical="center">
          <Text as="h2" textVariant="heading-strong-s" data-exclude-nav>
            {title}
          </Text>
          {info && <Tooltip content={info} />}
        </Row>
        {action}
      </Row>
      {children}
    </Column>
  );
}

/** The error state of a block: the message and Retry. */
export function LoadError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const labels = useBillingLabels();
  return (
    <Feedback tone="danger" description={errorMessage(error, labels.common.failed)}>
      {onRetry && (
        <Row paddingTop="8">
          <Button size="s" variant="secondary" onClick={onRetry}>
            {labels.common.retry}
          </Button>
        </Row>
      )}
    </Feedback>
  );
}

export function RowsSkeleton({ rows = 2 }: { rows?: number }) {
  const labels = useBillingLabels();
  return (
    <Column fillWidth gap="8" aria-busy="true" aria-label={labels.common.loading}>
      {["first", "second", "third", "fourth"].slice(0, rows).map((slot, index) => (
        <Skeleton key={slot} shape="block" height="48" delay={index * 80} />
      ))}
    </Column>
  );
}
