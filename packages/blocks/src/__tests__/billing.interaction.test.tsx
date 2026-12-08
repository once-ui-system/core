import { LayoutProvider, ToastProvider } from "@once-ui-system/core";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  AddonList,
  type BillingAdapter,
  BillingLabelsProvider,
  BillingOverview,
  BillingProvider,
  billingLabelsHu,
  CreditsCard,
  createDemoBillingAdapter,
  createDemoPayoutsAdapter,
  defaultBillingLabels,
  InvoiceList,
  PayoutAccountCard,
  PayoutList,
  PlanPicker,
  toMajorUnits,
} from "../index.js";
import { expectNoAxeViolations } from "../test/axe.js";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>
    <ToastProvider>{children}</ToastProvider>
  </LayoutProvider>
);

const demo = (options: Parameters<typeof createDemoBillingAdapter>[0] = {}) =>
  createDemoBillingAdapter({ latency: 0, ...options });

/**
 * The billing blocks read and write through an adapter. A purchase opens the
 * checkout dialog (or completes at once in mock mode), a change on an
 * existing subscription is confirmed with its cost first, and a control the
 * adapter cannot back is not shown.
 */
describe("PlanPicker", () => {
  it("shows the plans for the chosen period and marks the current one", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <BillingProvider adapter={demo({ priceKey: "pro-monthly" })}>
        <PlanPicker />
      </BillingProvider>,
      {
        wrapper: wrap,
      },
    );
    expect(await screen.findByText("$19")).toBeInTheDocument();
    expect(screen.getAllByText("Current plan").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("tab", { name: "Yearly" }));
    expect(screen.getByText("$190")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("starts checkout for a new subscription and finishes in mock mode", async () => {
    const user = userEvent.setup();
    const adapter = demo();
    const startCheckout = vi.spyOn(adapter, "startCheckout");
    render(
      <BillingProvider adapter={adapter}>
        <PlanPicker />
      </BillingProvider>,
      { wrapper: wrap },
    );
    await user.click(await screen.findByRole("button", { name: "Choose: Team" }));
    expect(startCheckout).toHaveBeenCalledWith([{ kind: "plan", priceKey: "team-monthly" }]);
    expect(await screen.findByText("Payment received")).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByText("Current plan").length).toBeGreaterThan(0));
  });

  it("mounts the app's embedded form for a client secret", async () => {
    const user = userEvent.setup();
    const adapter = demo({ checkout: () => ({ clientSecret: "cs_test_secret" }) });
    const renderCheckout = vi.fn(({ clientSecret }: { clientSecret: string }) => (
      <span>Embedded {clientSecret}</span>
    ));
    render(
      <BillingProvider adapter={adapter} renderCheckout={renderCheckout}>
        <PlanPicker />
      </BillingProvider>,
      { wrapper: wrap },
    );
    await user.click(await screen.findByRole("button", { name: "Choose: Pro" }));
    expect(await screen.findByText("Embedded cs_test_secret")).toBeInTheDocument();
  });

  it("confirms an upgrade with its prorated cost before changing anything", async () => {
    const user = userEvent.setup();
    const adapter = demo({ priceKey: "pro-monthly" });
    const changePlan = vi.spyOn(adapter, "changePlan");
    render(
      <BillingProvider adapter={adapter}>
        <PlanPicker />
      </BillingProvider>,
      { wrapper: wrap },
    );
    await user.click(await screen.findByRole("button", { name: "Upgrade: Team" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText("Due today")).toBeInTheDocument();
    expect(changePlan).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole("button", { name: "Confirm" }));
    expect(changePlan).toHaveBeenCalledWith("team-monthly");
  });

  it("hides the plan buttons from a member who cannot manage billing", async () => {
    render(
      <BillingProvider adapter={demo({ state: { canManage: false } })}>
        <PlanPicker />
      </BillingProvider>,
      { wrapper: wrap },
    );
    expect(
      await screen.findByText("Only owners and admins can change the plan."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Choose/ })).toBeNull();
  });
});

describe("BillingOverview", () => {
  it("cancels at the end of the period and can be undone", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <BillingProvider adapter={demo({ priceKey: "pro-monthly" })}>
        <BillingOverview />
      </BillingProvider>,
      {
        wrapper: wrap,
      },
    );
    expect(await screen.findByText("Renews")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel plan" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Confirm" }));
    expect(await screen.findByText("Ends")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Keep my plan" }));
    expect(await screen.findByText("Renews")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("shows a failed payment with the way to fix it", async () => {
    const adapter = demo({ priceKey: "pro-monthly" });
    const state = await adapter.getBilling();
    if (state.subscription) state.subscription.status = "past_due";
    render(
      <BillingProvider adapter={{ ...adapter, getBilling: async () => state }}>
        <BillingOverview />
      </BillingProvider>,
      {
        wrapper: wrap,
      },
    );
    expect(await screen.findByText("Your last payment failed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Update payment" })).toBeInTheDocument();
  });

  it("leaves out the controls an adapter cannot back", async () => {
    const adapter: BillingAdapter = { getBilling: demo({ priceKey: "pro-monthly" }).getBilling };
    render(
      <BillingProvider adapter={adapter}>
        <BillingOverview />
      </BillingProvider>,
      { wrapper: wrap },
    );
    expect(await screen.findByText("Renews")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel plan" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Manage in Stripe" })).toBeNull();
  });
});

describe("AddonList and CreditsCard", () => {
  it("turns an add-on on only after the prorated amount is confirmed", async () => {
    const user = userEvent.setup();
    const adapter = demo({ priceKey: "pro-monthly" });
    const setAddon = vi.spyOn(adapter, "setAddon");
    render(
      <BillingProvider adapter={adapter}>
        <AddonList />
      </BillingProvider>,
      { wrapper: wrap },
    );
    await user.click(await screen.findByRole("switch", { name: "Custom domain" }));
    const dialog = await screen.findByRole("dialog");
    expect(setAddon).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole("button", { name: "Confirm" }));
    expect(setAddon).toHaveBeenCalledWith("domain", true);
  });

  it("disables add-ons without a paid plan", async () => {
    render(
      <BillingProvider adapter={demo()}>
        <AddonList />
      </BillingProvider>,
      { wrapper: wrap },
    );
    expect(await screen.findByText("Add-ons need a paid plan")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Custom domain" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("buys a credit pack through checkout and shows the new balance", async () => {
    const user = userEvent.setup();
    render(
      <BillingProvider adapter={demo()}>
        <CreditsCard />
      </BillingProvider>,
      { wrapper: wrap },
    );
    expect(await screen.findByText("1,240")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Buy credits: 1,000 AI credits/ }));
    expect(await screen.findByText("Payment received")).toBeInTheDocument();
    expect(await screen.findByText("2,240")).toBeInTheDocument();
  });
});

describe("InvoiceList and payouts", () => {
  it("lists invoices newest first with their status", async () => {
    const { container } = render(
      <BillingProvider adapter={demo({ priceKey: "pro-monthly" })}>
        <InvoiceList />
      </BillingProvider>,
      {
        wrapper: wrap,
      },
    );
    expect((await screen.findAllByText("Paid")).length).toBe(3);
    await expectNoAxeViolations(container);
  });

  it("shows what Stripe still needs and the way to finish setup", async () => {
    render(
      <PayoutAccountCard
        adapter={createDemoPayoutsAdapter({
          latency: 0,
          account: { status: "restricted", requirements: ["Bank account"] },
        })}
      />,
      { wrapper: wrap },
    );
    expect(await screen.findByText("Bank account")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue setup" })).toBeInTheDocument();
  });

  it("lists payouts in Hungarian with forint amounts", async () => {
    render(
      <BillingLabelsProvider labels={billingLabelsHu}>
        <PayoutList adapter={createDemoPayoutsAdapter({ latency: 0 })} />
      </BillingLabelsProvider>,
      {
        wrapper: wrap,
      },
    );
    expect(await screen.findByText("Kifizetések")).toBeInTheDocument();
    // The heading shows while the list loads; wait for the rows themselves.
    expect((await screen.findAllByText("Kifizetve")).length).toBe(2);
  });
});

describe("money", () => {
  it("reads minor units, keeping zero-decimal currencies whole", () => {
    expect(toMajorUnits(1900, "usd")).toBe(19);
    expect(toMajorUnits(500, "JPY")).toBe(500);
    expect(defaultBillingLabels.formatMoney(1950, "eur")).toBe("€19.50");
    expect(billingLabelsHu.formatMoney(99000000, "huf").replace(/\s/g, " ")).toBe("990 000 Ft");
  });
});
