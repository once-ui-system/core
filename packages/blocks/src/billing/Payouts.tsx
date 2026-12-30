"use client";

import { Button, Column, Grid, Row, Setting, Tag, Text, type Tone } from "@once-ui-system/core";
import { type ReactNode, useState } from "react";
import {
  BillingPanel,
  errorMessage,
  LoadError,
  RowsSkeleton,
  useBillingLabels,
  useRecord,
} from "./shared.js";
import type {
  Money,
  Payout,
  PayoutAccount,
  PayoutAccountStatus,
  PayoutBalance,
  PayoutStatus,
  PayoutsAdapter,
} from "./types.js";

/**
 * Read views of a seller's connected account: its state, its balance and its
 * payouts. They never move money. The action that does (a payout, onboarding
 * in place) is Stripe's own embedded component, which the app passes in as
 * `action` (Stack's `ConnectEmbed`).
 */

const ACCOUNT_TONE: Record<PayoutAccountStatus, Tone> = {
  none: "neutral",
  onboarding: "warning",
  restricted: "danger",
  active: "success",
};

const PAYOUT_TONE: Record<PayoutStatus, Tone> = {
  paid: "success",
  pending: "neutral",
  in_transit: "info",
  canceled: "neutral",
  failed: "danger",
};

export interface PayoutAccountCardProps {
  adapter: PayoutsAdapter;
  /** In place of the onboarding link: Stripe's embedded onboarding, opened by the app. */
  onSetUp?: () => void;
}

/** The connected account's state, what Stripe still needs, and the way to finish setup. */
export function PayoutAccountCard({ adapter, onSetUp }: PayoutAccountCardProps) {
  const labels = useBillingLabels();
  const record = useRecord<PayoutAccount>(() => adapter.getAccount());
  const [opening, setOpening] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const account = record.data;
  const title = labels.payouts.accountTitle;

  const setUp = async () => {
    if (onSetUp) return onSetUp();
    if (!adapter.onboardingLink) return;
    setOpening(true);
    setLinkError(null);
    try {
      const { url } = await adapter.onboardingLink();
      window.location.assign(url);
    } catch (error) {
      setLinkError(errorMessage(error, labels.common.failed));
      setOpening(false);
    }
  };

  if (record.error) {
    return (
      <BillingPanel title={title}>
        <LoadError error={record.error} onRetry={() => void record.reload()} />
      </BillingPanel>
    );
  }
  if (!account) {
    return (
      <BillingPanel title={title}>
        <RowsSkeleton rows={2} />
      </BillingPanel>
    );
  }

  const needsSetup = account.status !== "active";
  const canSetUp = needsSetup && (onSetUp || adapter.onboardingLink);
  const dot = (on?: boolean) => (
    <Tag
      size="s"
      tone={on ? "success" : "neutral"}
      label={on ? labels.addons.on : labels.addons.off}
    />
  );

  return (
    <BillingPanel
      title={title}
      action={
        <Tag
          size="s"
          tone={ACCOUNT_TONE[account.status]}
          label={labels.payouts.status[account.status]}
        />
      }
    >
      {account.status !== "none" && (
        <Column fillWidth gap="8">
          {account.name && (
            <Setting label={account.name}>
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                {[account.country, account.defaultCurrency?.toUpperCase()]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </Setting>
          )}
          <Setting label={labels.payouts.chargesOn}>{dot(account.chargesEnabled)}</Setting>
          <Setting label={labels.payouts.payoutsOn}>{dot(account.payoutsEnabled)}</Setting>
        </Column>
      )}
      {account.requirements && account.requirements.length > 0 && (
        <Column fillWidth gap="8" borderTop paddingTop="16">
          <Row gap="8" vertical="center" wrap>
            <Text
              as="h3"
              textVariant="label-default-s"
              onBackground="warning-weak"
              data-exclude-nav
            >
              {labels.payouts.needs}
            </Text>
            {account.dueBy && (
              <Text textVariant="body-default-s" onBackground="neutral-weak">
                {labels.payouts.dueBy(labels.formatDate(account.dueBy))}
              </Text>
            )}
          </Row>
          <Column as="ul" gap="4" textVariant="body-default-s">
            {account.requirements.map((item) => (
              <Text as="li" key={item}>
                {item}
              </Text>
            ))}
          </Column>
        </Column>
      )}
      {linkError && (
        <Text textVariant="body-default-s" onBackground="danger-weak" role="alert">
          {linkError}
        </Text>
      )}
      {(canSetUp || account.dashboardUrl) && (
        <Row gap="8" wrap>
          {canSetUp && (
            <Button type="button" size="s" onClick={() => void setUp()} loading={opening}>
              {account.status === "none" ? labels.payouts.setUp : labels.payouts.continueSetUp}
            </Button>
          )}
          {account.dashboardUrl && (
            <Button
              size="s"
              variant="secondary"
              href={account.dashboardUrl}
              suffixIcon="externalLink"
            >
              {labels.payouts.dashboard}
            </Button>
          )}
        </Row>
      )}
    </BillingPanel>
  );
}

export interface BalanceCardProps {
  adapter: PayoutsAdapter;
  /** The payout action: Stripe's embedded payouts component, or a button that opens it. */
  action?: ReactNode;
}

/** Available and on-the-way money, per currency. */
export function BalanceCard({ adapter, action }: BalanceCardProps) {
  const labels = useBillingLabels();
  const load = adapter.getBalance;
  const record = useRecord<PayoutBalance>(load ? () => load() : null);
  if (!load) return null;
  const title = labels.payouts.balanceTitle;
  const sum = (list: Money[]) =>
    list.length === 0 ? "–" : list.map((m) => labels.formatMoney(m.amount, m.currency)).join(" · ");

  return (
    <BillingPanel title={title} action={action}>
      {record.error ? (
        <LoadError error={record.error} onRetry={() => void record.reload()} />
      ) : !record.data ? (
        <RowsSkeleton rows={1} />
      ) : (
        <Grid fillWidth columns="2" gap="16" s={{ columns: "1" }}>
          <Column gap="4">
            <Text textVariant="label-default-s" onBackground="neutral-weak">
              {labels.payouts.available}
            </Text>
            <Text textVariant="heading-strong-l">{sum(record.data.available)}</Text>
          </Column>
          <Column gap="4">
            <Text textVariant="label-default-s" onBackground="neutral-weak">
              {labels.payouts.pending}
            </Text>
            <Text textVariant="heading-strong-l" onBackground="neutral-medium">
              {sum(record.data.pending)}
            </Text>
          </Column>
        </Grid>
      )}
    </BillingPanel>
  );
}

export interface PayoutListProps {
  adapter: PayoutsAdapter;
  limit?: number;
}

/** Payouts to the bank, newest first, with when each arrives. */
export function PayoutList({ adapter, limit }: PayoutListProps) {
  const labels = useBillingLabels();
  const load = adapter.listPayouts;
  const record = useRecord<Payout[]>(load ? () => load() : null);
  if (!load) return null;
  const payouts = record.data
    ? [...record.data].sort((a, b) => b.arrivalDate.localeCompare(a.arrivalDate)).slice(0, limit)
    : null;

  return (
    <BillingPanel title={labels.payouts.listTitle} info={labels.payouts.pendingInfo}>
      {record.error ? (
        <LoadError error={record.error} onRetry={() => void record.reload()} />
      ) : !payouts ? (
        <RowsSkeleton rows={3} />
      ) : payouts.length === 0 ? (
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {labels.payouts.empty}
        </Text>
      ) : (
        <Column as="ul" fillWidth>
          {payouts.map((payout, index) => {
            const date = labels.formatDate(payout.arrivalDate);
            return (
              <Row
                as="li"
                key={payout.id}
                fillWidth
                gap="16"
                paddingY="12"
                vertical="center"
                borderTop={index > 0 ? "neutral-alpha-weak" : undefined}
              >
                <Column flex={1} gap="2" minWidth={0}>
                  <Text textVariant="label-default-m">
                    {labels.formatMoney(payout.amount, payout.currency)}
                  </Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak" truncate>
                    {[
                      payout.status === "paid"
                        ? labels.payouts.arrived(date)
                        : labels.payouts.arrives(date),
                      payout.destination,
                      payout.method === "instant" ? labels.payouts.instant : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                  {payout.status === "failed" && payout.failureMessage && (
                    <Text textVariant="body-default-s" onBackground="danger-weak">
                      {payout.failureMessage}
                    </Text>
                  )}
                </Column>
                <Tag
                  size="s"
                  tone={PAYOUT_TONE[payout.status]}
                  label={labels.payouts.payoutStatus[payout.status]}
                />
              </Row>
            );
          })}
        </Column>
      )}
    </BillingPanel>
  );
}
