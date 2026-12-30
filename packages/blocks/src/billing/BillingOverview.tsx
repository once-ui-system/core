"use client";

import { Button, Column, Feedback, Row, Setting, Tag, Text, type Tone } from "@once-ui-system/core";
import { useState } from "react";
import { formatPlanPrice } from "./PlanPicker.js";
import { BillingPanel, LoadError, RowsSkeleton, useBilling, useBillingLabels } from "./shared.js";
import type { SubscriptionStatus } from "./types.js";

export interface BillingOverviewProps {
  /** Where "Change plan" goes, such as `?settings=plans`. Leave out to hide it. */
  plansHref?: string;
  /** Called by "Change plan" instead of a link. */
  onChangePlan?: () => void;
}

const STATUS_TONE: Record<SubscriptionStatus, Tone> = {
  trialing: "info",
  active: "success",
  past_due: "danger",
  unpaid: "danger",
  incomplete: "warning",
  incomplete_expired: "neutral",
  paused: "neutral",
  canceled: "neutral",
};

/**
 * The plan at a glance: its name and status, when it renews or ends, a
 * change waiting for the period to end, and a failed payment. Cancelling
 * keeps the plan to the end of the period and can be undone until then.
 * Sits inside `BillingProvider`.
 */
export function BillingOverview({ plansHref, onChangePlan }: BillingOverviewProps) {
  const labels = useBillingLabels();
  const { billing, error, reload, adapter, run, busy, confirmChange, canManage } = useBilling();
  const [portalBusy, setPortalBusy] = useState(false);

  const openPortal = adapter.openPortal
    ? async () => {
        setPortalBusy(true);
        const ok = await run(async () => {
          const { url } = await adapter.openPortal!();
          window.location.assign(url);
        });
        if (!ok) setPortalBusy(false);
      }
    : undefined;

  const manage =
    canManage && openPortal ? (
      <Button
        type="button"
        size="s"
        variant="secondary"
        suffixIcon="externalLink"
        loading={portalBusy}
        onClick={openPortal}
      >
        {labels.overview.manage}
      </Button>
    ) : undefined;

  if (error) {
    return (
      <BillingPanel title={labels.overview.title}>
        <LoadError error={error} onRetry={() => void reload()} />
      </BillingPanel>
    );
  }
  if (!billing) {
    return (
      <BillingPanel title={labels.overview.title}>
        <RowsSkeleton rows={2} />
      </BillingPanel>
    );
  }

  const subscription = billing.subscription;
  const plan =
    billing.plans.find((p) => p.key === subscription?.planKey) ?? billing.plans.find((p) => p.free);
  const scheduledPlan = subscription?.scheduledChange
    ? billing.plans.find((p) => p.key === subscription.scheduledChange?.planKey)
    : undefined;
  const failed = subscription?.status === "past_due" || subscription?.status === "unpaid";
  const date = (iso?: string | null) => (iso ? labels.formatDate(iso) : null);
  const periodEnd = date(subscription?.currentPeriodEnd);
  const changePlan =
    canManage && (plansHref || onChangePlan) ? (
      <Button size="s" variant="secondary" href={plansHref} onClick={onChangePlan}>
        {labels.plans.title}
      </Button>
    ) : null;

  return (
    <BillingPanel title={labels.overview.title} action={manage}>
      {failed && (
        <Feedback
          tone="danger"
          title={labels.overview.pastDue}
          description={labels.overview.pastDueBody}
        >
          {openPortal && canManage && (
            <Row paddingTop="8">
              <Button
                type="button"
                size="s"
                tone="danger"
                onClick={openPortal}
                loading={portalBusy}
              >
                {labels.overview.updatePayment}
              </Button>
            </Row>
          )}
        </Feedback>
      )}
      <Column fillWidth gap="8">
        <Setting label={labels.overview.plan}>
          <Row gap="8" vertical="center" horizontal="end" wrap>
            <Text textVariant="label-strong-m">{plan?.name ?? labels.plans.free}</Text>
            {subscription ? (
              <Tag
                size="s"
                tone={STATUS_TONE[subscription.status]}
                label={labels.status[subscription.status]}
              />
            ) : (
              <Tag size="s" tone="neutral" label={labels.overview.freeBody} />
            )}
            {changePlan}
          </Row>
        </Setting>
        {subscription?.amount != null && subscription.interval && (
          <Setting label={labels.overview.nextPayment}>
            <Text textVariant="label-default-m" onBackground="neutral-medium">
              {formatPlanPrice(
                labels,
                subscription.amount,
                billing.currency,
                subscription.interval,
              )}
            </Text>
          </Setting>
        )}
        {subscription?.status === "trialing" && subscription.trialEndsAt && (
          <Setting label={labels.overview.trialEnds}>
            <Text textVariant="label-default-m" onBackground="neutral-medium">
              {date(subscription.trialEndsAt)}
            </Text>
          </Setting>
        )}
        {subscription && periodEnd && (
          <Setting
            label={subscription.cancelAtPeriodEnd ? labels.overview.ends : labels.overview.renews}
          >
            <Row gap="8" vertical="center" horizontal="end">
              <Text textVariant="label-default-m" onBackground="neutral-medium">
                {periodEnd}
              </Text>
              {canManage && subscription.cancelAtPeriodEnd && adapter.resume && (
                <Button
                  type="button"
                  size="s"
                  variant="secondary"
                  loading={busy}
                  onClick={() => void run(() => adapter.resume!(), labels.overview.resumed)}
                >
                  {labels.overview.resume}
                </Button>
              )}
              {canManage && !subscription.cancelAtPeriodEnd && adapter.cancel && !failed && (
                <Button
                  type="button"
                  size="s"
                  variant="secondary"
                  onClick={() =>
                    confirmChange({
                      items: [],
                      title: labels.overview.cancelTitle,
                      body: labels.overview.cancelBody(periodEnd),
                      apply: () => adapter.cancel!(),
                      success: labels.overview.cancelled,
                    })
                  }
                >
                  {labels.overview.cancelPlan}
                </Button>
              )}
            </Row>
          </Setting>
        )}
      </Column>
      {subscription?.scheduledChange && (
        <Feedback
          tone="info"
          description={labels.overview.scheduled(
            scheduledPlan?.name ?? subscription.scheduledChange.planKey,
            labels.formatDate(subscription.scheduledChange.at),
          )}
        >
          {canManage && adapter.resume && (
            <Row paddingTop="8">
              <Button
                type="button"
                size="s"
                variant="secondary"
                loading={busy}
                onClick={() => void run(() => adapter.resume!(), labels.overview.resumed)}
              >
                {labels.overview.keepCurrent}
              </Button>
            </Row>
          )}
        </Feedback>
      )}
    </BillingPanel>
  );
}
