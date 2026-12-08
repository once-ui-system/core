"use client";

import { Column, Row, Setting, Switch, Text } from "@once-ui-system/core";
import { formatPlanPrice } from "./PlanPicker.js";
import { BillingPanel, LoadError, RowsSkeleton, useBilling, useBillingLabels } from "./shared.js";
import type { BillingAddon } from "./types.js";

export interface AddonListProps {
  /** The panel's title. Default: the `addons.title` label. */
  title?: string;
}

/**
 * Add-ons switched on or off on the current subscription. Each switch first
 * shows the prorated amount (the adapter's `previewChange`) and changes
 * nothing until it is confirmed. Without a paid plan the switches are off
 * and disabled. Sits inside `BillingProvider`.
 */
export function AddonList({ title }: AddonListProps) {
  const labels = useBillingLabels();
  const { billing, error, reload, adapter, confirmChange, busy, canManage } = useBilling();

  if (error) {
    return (
      <BillingPanel title={title ?? labels.addons.title}>
        <LoadError error={error} onRetry={() => void reload()} />
      </BillingPanel>
    );
  }
  if (!billing) {
    return (
      <BillingPanel title={title ?? labels.addons.title}>
        <RowsSkeleton rows={2} />
      </BillingPanel>
    );
  }
  const addons = billing.addons ?? [];
  if (addons.length === 0) return null;

  const subscribed = Boolean(billing.subscription) && billing.subscription?.status !== "canceled";
  const editable = canManage && subscribed && Boolean(adapter.setAddon);

  const toggle = (addon: BillingAddon, on: boolean) =>
    confirmChange({
      items: [{ kind: "addon", key: addon.key, on }],
      title: addon.name,
      apply: () => adapter.setAddon!(addon.key, on),
      success: on ? labels.addons.turnedOn(addon.name) : labels.addons.turnedOff(addon.name),
    });

  return (
    <BillingPanel title={title ?? labels.addons.title}>
      {!subscribed && (
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {labels.addons.needsPlan}
        </Text>
      )}
      <Column fillWidth gap="8">
        {addons.map((addon) => (
          <Setting key={addon.key} label={addon.name} info={addon.description}>
            <Row gap="12" vertical="center">
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                {formatPlanPrice(
                  labels,
                  addon.amount,
                  addon.currency ?? billing.currency,
                  addon.interval,
                )}
              </Text>
              <Switch
                aria-label={addon.name}
                checked={addon.active}
                disabled={!editable || busy}
                onCheckedChange={(on) => toggle(addon, on)}
              />
            </Row>
          </Setting>
        ))}
      </Column>
    </BillingPanel>
  );
}
