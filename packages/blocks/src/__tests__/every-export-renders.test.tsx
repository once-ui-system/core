import {
  DataThemeProvider,
  IconProvider,
  LayoutProvider,
  ThemeProvider,
  ToastProvider,
} from "@once-ui-system/core";
import { act, render } from "@testing-library/react";
import type React from "react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as Blocks from "../index.js";

/**
 * Every block the package exports renders, on the client and on the server,
 * with the props its docs call minimal, without throwing and without React
 * logging an error or warning. Core's every-export-renders.test.tsx is the
 * same check for core; it covered the blocks too until 3.0 moved them here.
 */

type AnyComponent = React.ComponentType<Record<string, unknown>>;

/** Props for components whose required props make an empty render meaningless. */
const fixtures: Record<string, Record<string, unknown>> = {
  LogoCloud: { logos: [{ wordmark: "/logo.svg" }] },
  FamilyFooter: { brand: { name: "Fjell" }, year: 2026 },
  AccountSettings: { adapter: Blocks.createDemoAccountAdapter({ latency: 0 }) },
  SecuritySettings: { adapter: Blocks.createDemoAccountAdapter({ latency: 0 }) },
  OrganizationSettings: { adapter: Blocks.createDemoOrganizationAdapter({ latency: 0 }) },
  SettingsLayout: { sections: [{ value: "a", label: "A", content: "Section A" }] },
  SettingsLabelsProvider: { children: "Labelled" },
  SettingsDialog: {
    open: true,
    onClose: () => {},
    sections: [{ value: "a", label: "A", content: "Section A" }],
  },
  // The billing blocks run on the in-memory demo adapters.
  BillingOverview: {
    adapter: Blocks.createDemoBillingAdapter({ latency: 0, priceKey: "pro-monthly" }),
  },
  BillingProvider: {
    adapter: Blocks.createDemoBillingAdapter({ latency: 0 }),
    children: "Billing",
  },
  BillingLabelsProvider: { children: "Labelled" },
  CheckoutDialog: { open: true, onClose: () => {}, status: "loading" },
  InvoiceList: {
    adapter: Blocks.createDemoBillingAdapter({ latency: 0, priceKey: "pro-monthly" }),
  },
  PayoutAccountCard: { adapter: Blocks.createDemoPayoutsAdapter({ latency: 0 }) },
  BalanceCard: { adapter: Blocks.createDemoPayoutsAdapter({ latency: 0 }) },
  PayoutList: { adapter: Blocks.createDemoPayoutsAdapter({ latency: 0 }) },
  UpgradeNotice: { feature: "Analytics", href: "/billing" },
  // The sign-in flow on the in-memory adapter.
  AuthFlow: {
    manifest: { app: { name: "Halden", home: "/" }, auth: { providers: ["google"] } },
    adapter: Blocks.createDemoAuthAdapter({ latency: 0 }),
  },
  // The consent screen with a pick of two venues.
  OAuthConsent: {
    client: { value: "C" },
    product: { value: "T" },
    title: "Claude wants to use Tavilio",
    approveLabel: "Approve",
    denyLabel: "Deny",
    onApprove: () => {},
    onDeny: () => {},
    choices: {
      items: [
        { id: "a", name: "Side Cafe" },
        { id: "b", name: "Fjell", icon: "store" },
      ],
      selected: ["a"],
      onSelectedChange: () => {},
    },
  },
  OAuthConsentNotice: { title: "Nothing to approve" },
  ConsentLogos: { client: { value: "C" }, product: { src: "/logo.svg" } },
  ConsentChoiceList: {
    items: [{ id: "a", name: "Side Cafe" }],
    selected: [],
    onSelectedChange: () => {},
  },
  LandingPage: { plan: Blocks.editorialExamplePlan },
  // The shell from the worked app.json, on its home page.
  AppShell: {
    manifest: Blocks.appExampleManifest,
    pathname: "/fjell/home",
    children: "Home",
  },
  AppPageHeader: { title: "Finances", info: "At the rate of each day." },
  AppPageActions: { children: "New" },
  HelpMenu: { onFeedback: () => {}, onChangelog: () => {}, unread: true },
  AppAppearance: { appearance: Blocks.appExampleManifest.appearance },
  AppSplash: { app: Blocks.appExampleManifest.app, onComplete: () => {} },
  // The landing kit's parts take a section as a plan writes it.
  ClosingCta: { section: { id: "close", type: "cta", props: { title: "Start today" } } },
  CountingStats: {
    section: { id: "figures", type: "stats", props: { items: [{ value: "38", label: "huts" }] } },
  },
  MomentBand: {
    plan: Blocks.sceneExamplePlan,
    moment: { effect: "GradientFx", line: "The weather decides." },
  },
  LandingEffectSlot: {
    plan: Blocks.sceneExamplePlan,
    effect: { effect: "GradientFx" },
    slot: "stage",
  },
};

const isComponent = (value: unknown) => {
  if (typeof value === "function") return !/^class\s/.test(Function.prototype.toString.call(value));
  if (!value || typeof value !== "object" || !("$$typeof" in value)) return false;
  const tag = (value as { $$typeof: symbol }).$$typeof;
  return tag === Symbol.for("react.forward_ref") || tag === Symbol.for("react.memo");
};

const components = Object.entries(Blocks as Record<string, unknown>)
  .filter(([name, value]) => /^[A-Z]/.test(name) && isComponent(value))
  .sort(([a], [b]) => a.localeCompare(b));

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LayoutProvider>
        <DataThemeProvider>
          <ToastProvider>
            <IconProvider>{children}</IconProvider>
          </ToastProvider>
        </DataThemeProvider>
      </LayoutProvider>
    </ThemeProvider>
  );
}

/** StylePanel's sections read the state StylePanelRoot holds, so they render inside one. */
const needsRoot = (name: string) => /^StylePanel(?!Root$)./.test(name);
/** The billing blocks read the billing BillingProvider loads, so they render inside one. */
const needsBilling = (name: string) =>
  ["AddonList", "BillingOverview", "CreditsCard", "InvoiceList", "PlanPicker"].includes(name);
/** MascotPanel's likewise read MascotPanelRoot's. */
const needsMascotRoot = (name: string) => /^MascotPanel(?!Root$)./.test(name);

function element(name: string, Component: AnyComponent) {
  const child = createElement(Component, fixtures[name] ?? {});
  return (
    <Providers>
      {needsRoot(name) ? (
        <Blocks.StylePanelRoot>{child}</Blocks.StylePanelRoot>
      ) : needsBilling(name) ? (
        <Blocks.BillingProvider
          adapter={Blocks.createDemoBillingAdapter({ latency: 0, priceKey: "pro-monthly" })}
        >
          {child}
        </Blocks.BillingProvider>
      ) : needsMascotRoot(name) ? (
        <Blocks.MascotPanelRoot>{child}</Blocks.MascotPanelRoot>
      ) : (
        child
      )}
    </Providers>
  );
}

/** React reports bad markup through console.error/warn; a log here is a failure. */
let logs: string[] = [];
beforeEach(() => {
  logs = [];
  for (const level of ["error", "warn"] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      logs.push(`console.${level}: ${args.map(String).join(" ").slice(0, 400)}`);
    });
  }
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("every exported block", () => {
  it("is found", () => {
    // Guards the export walk itself: if it silently found nothing, every case below would vanish.
    expect(components.length).toBeGreaterThan(3);
  });

  it.each(components)("%s renders on the client and unmounts cleanly", async (name, value) => {
    const view = render(element(name, value as AnyComponent));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    view.unmount();
    expect(logs).toEqual([]);
  });

  it.each(components)("%s renders on the server", (name, value) => {
    expect(() => renderToString(element(name, value as AnyComponent))).not.toThrow();
    expect(logs).toEqual([]);
  });
});
