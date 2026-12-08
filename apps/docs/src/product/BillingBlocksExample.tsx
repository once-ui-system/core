"use client";

import {
  AddonList,
  BalanceCard,
  BillingOverview,
  BillingLabelsProvider,
  BillingProvider,
  billingLabelsHu,
  CreditsCard,
  createDemoBillingAdapter,
  createDemoPayoutsAdapter,
  InvoiceList,
  PayoutAccountCard,
  PayoutList,
  PlanPicker,
  type RenderCheckoutProps,
} from "@once-ui-system/blocks";
import { Button, Column, Grid, Text } from "@once-ui-system/core";
import { useMemo } from "react";

/**
 * Stands in for Stripe's embedded Checkout, which an app mounts from Stack's
 * billing slice. The docs have no Stripe key, so this draws a plain panel
 * with a button that reports the payment complete.
 */
function DemoCheckout({ onComplete }: RenderCheckoutProps) {
  return (
    <Column fillWidth gap="16" padding="24" radius="l" border background="page" horizontal="center">
      <Text textVariant="body-default-m" onBackground="neutral-weak" align="center">
        Stripe's embedded Checkout mounts here.
      </Text>
      <Button onClick={onComplete}>Pay (demo)</Button>
    </Column>
  );
}

/** The billing blocks on the in-memory demo adapter: every control works until the page reloads. */
export function BillingBlocksExample({
  hungarian = false,
  subscribed = true,
}: {
  hungarian?: boolean;
  subscribed?: boolean;
}) {
  const adapter = useMemo(
    () =>
      createDemoBillingAdapter({
        priceKey: subscribed ? "pro-monthly" : null,
        checkout: () => ({ clientSecret: "cs_demo" }),
      }),
    [subscribed],
  );
  return (
    <BillingProvider
      adapter={adapter}
      labels={hungarian ? billingLabelsHu : undefined}
      renderCheckout={(props) => <DemoCheckout {...props} />}
    >
      <Column fillWidth gap="24">
        <BillingOverview />
        <PlanPicker />
        <Grid fillWidth columns="2" gap="24" m={{ columns: "1" }}>
          <AddonList />
          <CreditsCard />
        </Grid>
        <InvoiceList />
      </Column>
    </BillingProvider>
  );
}

/** The payout views of a seller's connected account, on the demo adapter. */
export function PayoutBlocksExample({ hungarian = false }: { hungarian?: boolean }) {
  const adapter = useMemo(() => createDemoPayoutsAdapter(), []);
  return (
    <BillingLabelsProvider labels={hungarian ? billingLabelsHu : undefined}>
      <Column fillWidth gap="24">
        <Grid fillWidth columns="2" gap="24" m={{ columns: "1" }}>
          <PayoutAccountCard adapter={adapter} />
          <BalanceCard adapter={adapter} />
        </Grid>
        <PayoutList adapter={adapter} />
      </Column>
    </BillingLabelsProvider>
  );
}
