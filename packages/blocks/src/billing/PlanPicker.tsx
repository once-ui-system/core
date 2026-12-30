"use client";

import {
  Button,
  Column,
  Grid,
  Heading,
  Icon,
  Row,
  SegmentedControl,
  Skeleton,
  Tag,
  Text,
} from "@once-ui-system/core";
import { useMemo, useState } from "react";
import { LoadError, useBilling, useBillingLabels } from "./shared.js";
import type { BillingInterval, BillingPlan, BillingState, PlanPrice } from "./types.js";

export interface PlanPickerProps {
  /** The billing period shown first. Default: the current subscription's, else `month`. */
  defaultInterval?: BillingInterval;
  /** Plans to leave out by key, such as a legacy plan. */
  hide?: string[];
}

/** The price a plan shows for `interval`: the flat one, else any. */
export function priceFor(plan: BillingPlan, interval: BillingInterval): PlanPrice | undefined {
  const flat = plan.prices.filter((price) => !price.usage);
  return (
    flat.find((price) => price.interval === interval) ??
    plan.prices.find((price) => price.interval === interval)
  );
}

/** The billing periods any plan has a price for, month first. */
export function intervalsOf(plans: BillingPlan[]): BillingInterval[] {
  const order: BillingInterval[] = ["month", "year", "week", "day"];
  const present = new Set(plans.flatMap((plan) => plan.prices.map((price) => price.interval)));
  return order.filter((interval) => present.has(interval));
}

/**
 * The catalog's plans side by side, with a month or year toggle and what
 * each unlocks. Choosing a plan opens checkout for a new subscription, or the
 * change confirmation (with the prorated amount) for an existing one; a
 * downgrade lands at the end of the period. Sits inside `BillingProvider`.
 */
export function PlanPicker({ defaultInterval, hide }: PlanPickerProps) {
  const { billing, error, reload } = useBilling();
  if (error) return <LoadError error={error} onRetry={() => void reload()} />;
  if (!billing) return <PlanPickerSkeleton />;
  return <PlanGrid billing={billing} defaultInterval={defaultInterval} hide={hide} />;
}

function PlanPickerSkeleton() {
  const labels = useBillingLabels();
  return (
    <Grid
      fillWidth
      columns="3"
      gap="16"
      m={{ columns: "1" }}
      aria-busy="true"
      aria-label={labels.common.loading}
    >
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} shape="block" height="320px" delay={index * 80} />
      ))}
    </Grid>
  );
}

function PlanGrid({
  billing,
  defaultInterval,
  hide,
}: {
  billing: BillingState;
  defaultInterval?: BillingInterval;
  hide?: string[];
}) {
  const labels = useBillingLabels();
  const plans = useMemo(
    () => billing.plans.filter((plan) => !hide?.includes(plan.key)),
    [billing.plans, hide],
  );
  const intervals = intervalsOf(plans);
  const [interval, setInterval] = useState<BillingInterval>(
    defaultInterval ?? billing.subscription?.interval ?? intervals[0] ?? "month",
  );
  const columns = String(Math.min(Math.max(plans.length, 1), 4)) as "1" | "2" | "3" | "4";

  return (
    <Column fillWidth gap="24">
      {intervals.length > 1 && (
        <Row fillWidth horizontal="center">
          <SegmentedControl
            aria-label={labels.interval.toggle}
            fillWidth={false}
            value={interval}
            onValueChange={(value) => setInterval(value as BillingInterval)}
            buttons={intervals.map((value) => ({
              value,
              label:
                value === "month"
                  ? labels.interval.month
                  : value === "year"
                    ? labels.interval.year
                    : labels.interval.per[value].replace("/ ", ""),
            }))}
          />
        </Row>
      )}
      <Grid fillWidth columns={columns} gap="16" m={{ columns: "1" }}>
        {plans.map((plan) => (
          <PlanCard key={plan.key} plan={plan} billing={billing} interval={interval} />
        ))}
      </Grid>
      {billing.canManage === false && (
        <Text as="p" textVariant="body-default-s" onBackground="neutral-weak" align="center">
          {labels.plans.noManage}
        </Text>
      )}
    </Column>
  );
}

function PlanCard({
  plan,
  billing,
  interval,
}: {
  plan: BillingPlan;
  billing: BillingState;
  interval: BillingInterval;
}) {
  const labels = useBillingLabels();
  const { adapter, purchase, confirmChange, busy, canManage } = useBilling();
  const subscription = billing.subscription;
  const price = priceFor(plan, interval);
  const usage = plan.prices.find((p) => p.usage && p.interval === interval)?.usage;
  const currency = price?.currency ?? billing.currency;

  const currentPlanKey = subscription?.planKey ?? billing.plans.find((p) => p.free)?.key;
  const isCurrentPlan = plan.key === currentPlanKey;
  const isCurrent = isCurrentPlan && (plan.free || !price || subscription?.priceKey === price.key);
  const scheduled =
    subscription?.scheduledChange &&
    subscription.scheduledChange.planKey === plan.key &&
    (!price ||
      !subscription.scheduledChange.priceKey ||
      subscription.scheduledChange.priceKey === price.key);

  const rank = (key: string | undefined) => billing.plans.findIndex((p) => p.key === key);
  const higher = rank(plan.key) > rank(currentPlanKey);

  let action: { label: string; onClick: () => void } | null = null;
  if (canManage && !isCurrent && !scheduled) {
    if (plan.free) {
      if (subscription && !subscription.cancelAtPeriodEnd && adapter.cancel) {
        action = {
          label: labels.plans.downgrade,
          onClick: () =>
            confirmChange({
              items: [],
              title: labels.overview.cancelTitle,
              body: subscription.currentPeriodEnd
                ? labels.overview.cancelBody(labels.formatDate(subscription.currentPeriodEnd))
                : undefined,
              apply: () => adapter.cancel!(),
              success: labels.overview.cancelled,
            }),
        };
      }
    } else if (price) {
      const items = [{ kind: "plan" as const, priceKey: price.key }];
      const label = isCurrentPlan
        ? labels.plans.choose
        : subscription
          ? higher
            ? labels.plans.upgrade
            : labels.plans.downgrade
          : labels.plans.choose;
      if (subscription && adapter.changePlan) {
        action = {
          label,
          onClick: () =>
            confirmChange({
              items,
              title: `${plan.name}, ${priceLabel(labels, price.amount, currency, price.interval)}`,
              apply: () => adapter.changePlan!(price.key),
            }),
        };
      } else if (!subscription && (adapter.startCheckout || adapter.buyCredits)) {
        action = {
          label,
          onClick: () =>
            void purchase(items, {
              title: plan.name,
              summary: priceLabel(labels, price.amount, currency, price.interval),
            }),
        };
      }
    }
  }

  return (
    <Column
      fillWidth
      background="surface"
      border={isCurrent ? "brand-alpha-medium" : true}
      radius="l"
      padding="24"
      gap="20"
      aria-current={isCurrent ? "true" : undefined}
    >
      <Column gap="8">
        <Row gap="8" vertical="center" wrap>
          <Heading as="h3" textVariant="heading-strong-m" data-exclude-nav>
            {plan.name}
          </Heading>
          {isCurrent ? (
            <Tag tone="brand" size="s" label={labels.plans.current} />
          ) : plan.badge ? (
            <Tag tone="accent" size="s" label={plan.badge} />
          ) : null}
        </Row>
        {plan.description && (
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            {plan.description}
          </Text>
        )}
      </Column>
      <Column gap="4">
        <Row gap="8" vertical="baseline" wrap>
          <Text textVariant="display-strong-xs">
            {plan.free || !price ? labels.plans.free : labels.formatMoney(price.amount, currency)}
          </Text>
          {price?.interval && !plan.free && (
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              {labels.interval.per[price.interval]}
            </Text>
          )}
        </Row>
        {usage && (
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            {usage}
          </Text>
        )}
        {price?.trialDays && !subscription ? (
          <Text textVariant="body-default-s" onBackground="success-weak">
            {labels.plans.trial(price.trialDays)}
          </Text>
        ) : null}
      </Column>
      {plan.features && plan.features.length > 0 && (
        <Column as="ul" gap="8" flex={1}>
          {plan.features.map((feature) => (
            <Row as="li" key={feature} gap="8" vertical="start">
              <Icon name="check" size="s" onBackground="brand-medium" marginTop="2" />
              <Text textVariant="body-default-s">{feature}</Text>
            </Row>
          ))}
        </Column>
      )}
      <Row fillWidth>
        {scheduled && subscription?.scheduledChange ? (
          <Button fillWidth variant="secondary" type="button" disabled>
            {labels.plans.scheduled(labels.formatDate(subscription.scheduledChange.at))}
          </Button>
        ) : isCurrent ? (
          <Button fillWidth variant="secondary" type="button" disabled>
            {labels.plans.current}
          </Button>
        ) : action ? (
          <Button
            type="button"
            fillWidth
            variant={higher || !subscription ? "primary" : "secondary"}
            onClick={action.onClick}
            disabled={busy}
            aria-label={`${action.label}: ${plan.name}`}
          >
            {action.label}
          </Button>
        ) : null}
      </Row>
    </Column>
  );
}

function priceLabel(
  labels: ReturnType<typeof useBillingLabels>,
  amount: number,
  currency: string,
  interval?: BillingInterval,
) {
  const money = labels.formatMoney(amount, currency);
  return interval
    ? `${money} ${labels.interval.per[interval]}`
    : `${money}, ${labels.interval.oneTime}`;
}

export { priceLabel as formatPlanPrice };
