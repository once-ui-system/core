"use client";

import { Button, Column, ProgressBar, Row, Tag, Text } from "@once-ui-system/core";
import { BillingPanel, LoadError, RowsSkeleton, useBilling, useBillingLabels } from "./shared.js";

export interface CreditsCardProps {
  /** The card's title. Default: the `credits.title` label. */
  title?: string;
}

/**
 * The credit balance, this period's usage, and the packs to top up with.
 * A pack opens checkout (prepaid, through Checkout: there is no off-session
 * charge to a saved card). Sits inside `BillingProvider`.
 */
export function CreditsCard({ title }: CreditsCardProps) {
  const labels = useBillingLabels();
  const { billing, error, reload, adapter, purchase, busy, canManage } = useBilling();
  const heading = title ?? labels.credits.title;

  if (error) {
    return (
      <BillingPanel title={heading}>
        <LoadError error={error} onRetry={() => void reload()} />
      </BillingPanel>
    );
  }
  if (!billing) {
    return (
      <BillingPanel title={heading}>
        <RowsSkeleton rows={2} />
      </BillingPanel>
    );
  }
  const credits = billing.credits;
  if (!credits) return null;
  const unit = credits.unit ?? labels.credits.unit;
  const n = labels.formatNumber;
  const canBuy = canManage && Boolean(adapter.buyCredits || adapter.startCheckout);

  return (
    <BillingPanel title={heading}>
      <Column gap="4">
        <Text textVariant="label-default-s" onBackground="neutral-weak">
          {labels.credits.balance}
        </Text>
        <Row gap="8" vertical="baseline">
          <Text textVariant="display-strong-xs">{n(credits.balance)}</Text>
          <Text textVariant="body-default-m" onBackground="neutral-weak">
            {unit}
          </Text>
        </Row>
        {credits.refillsAt && (
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            {labels.credits.refills(labels.formatDate(credits.refillsAt))}
          </Text>
        )}
      </Column>

      {credits.usage && credits.usage.length > 0 && (
        <Column fillWidth gap="12" borderTop paddingTop="16">
          <Text as="h3" textVariant="label-default-s" onBackground="neutral-weak" data-exclude-nav>
            {labels.credits.usage}
          </Text>
          {credits.usage.map((item) => (
            <Column key={item.label} fillWidth gap="8">
              <Row fillWidth horizontal="between" gap="12" textVariant="body-default-s">
                <Text>{item.label}</Text>
                <Text onBackground="neutral-weak">
                  {item.limit ? labels.credits.of(n(item.used), n(item.limit)) : n(item.used)}
                </Text>
              </Row>
              {item.limit ? (
                <ProgressBar
                  value={Math.min(item.used, item.limit)}
                  max={item.limit}
                  showLabel={false}
                  size="s"
                  barBackground={item.used >= item.limit ? "danger-strong" : "brand-strong"}
                  aria-label={item.label}
                />
              ) : null}
            </Column>
          ))}
        </Column>
      )}

      {canBuy && credits.packs && credits.packs.length > 0 && (
        <Column fillWidth gap="12" borderTop paddingTop="16">
          <Text as="h3" textVariant="label-default-s" onBackground="neutral-weak" data-exclude-nav>
            {labels.credits.buy}
          </Text>
          <Column fillWidth>
            {credits.packs.map((pack, index) => {
              const amount = labels.formatMoney(pack.amount, pack.currency ?? billing.currency);
              const name = credits.unit
                ? `${n(pack.credits)} ${credits.unit}`
                : labels.credits.pack(n(pack.credits));
              return (
                <Row
                  key={pack.key}
                  fillWidth
                  gap="12"
                  paddingY="8"
                  vertical="center"
                  borderTop={index > 0 ? "neutral-alpha-weak" : undefined}
                >
                  <Row flex={1} gap="8" vertical="center" wrap minWidth={0}>
                    <Text textVariant="label-default-m">{name}</Text>
                    {pack.badge && <Tag size="s" tone="accent" label={pack.badge} />}
                  </Row>
                  <Text textVariant="label-default-m" onBackground="neutral-medium">
                    {amount}
                  </Text>
                  <Button
                    type="button"
                    size="s"
                    variant="secondary"
                    disabled={busy}
                    aria-label={`${labels.credits.buy}: ${name}, ${amount}`}
                    onClick={() =>
                      void purchase([{ kind: "credits", packKey: pack.key }], {
                        title: name,
                        summary: amount,
                      })
                    }
                  >
                    {labels.credits.buyOne}
                  </Button>
                </Row>
              );
            })}
          </Column>
        </Column>
      )}
    </BillingPanel>
  );
}
