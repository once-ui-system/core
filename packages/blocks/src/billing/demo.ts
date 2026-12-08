import type {
  BillingAdapter,
  BillingItem,
  BillingPlan,
  BillingState,
  ChangePreview,
  CheckoutStart,
  Invoice,
  Payout,
  PayoutAccount,
  PayoutBalance,
  PayoutsAdapter,
} from "./types.js";

/**
 * Adapters that keep everything in memory, for docs, tests and an app's demo
 * or mock mode (no Stripe key). Every method is implemented, so every control
 * shows. A checkout completes at once (`{ completed: true }`) unless
 * `checkout` returns something else; writes last until the page reloads.
 */

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const DAY = 24 * 60 * 60 * 1000;
const iso = (time: number) => new Date(time).toISOString();

export const demoBillingPlans: BillingPlan[] = [
  {
    key: "free",
    name: "Free",
    description: "For trying things out on your own.",
    features: ["1 project", "Community support"],
    prices: [],
    free: true,
  },
  {
    key: "pro",
    name: "Pro",
    description: "For small teams shipping every week.",
    features: ["Unlimited projects", "Invitations by link", "Analytics"],
    badge: "Popular",
    prices: [
      { key: "pro-monthly", amount: 1900, interval: "month", trialDays: 14 },
      { key: "pro-yearly", amount: 19000, interval: "year", trialDays: 14 },
    ],
  },
  {
    key: "team",
    name: "Team",
    description: "For organizations with more people and an API to call.",
    features: ["Everything in Pro", "API access", "Priority support"],
    prices: [
      { key: "team-monthly", amount: 4900, interval: "month" },
      { key: "team-yearly", amount: 49000, interval: "year" },
      {
        key: "team-api",
        amount: 0,
        interval: "month",
        usage: "50,000 calls included, then $0.0015 each",
      },
    ],
  },
];

export interface DemoBillingOptions {
  /** Start on a subscription: a price key from the plans, such as `pro-monthly`. */
  priceKey?: string | null;
  /** Override any part of the starting state. */
  state?: Partial<BillingState>;
  /** Milliseconds each call takes, so loading states can be seen. Default 300. */
  latency?: number;
  /**
   * What `startCheckout` answers. Default: completes at once. Return a
   * `{ clientSecret }` to see the app's embedded form in the dialog.
   */
  checkout?: (items: BillingItem[]) => CheckoutStart;
}

export function createDemoBillingAdapter(options: DemoBillingOptions = {}): BillingAdapter {
  const latency = options.latency ?? 300;
  const now = Date.now();
  const plans = options.state?.plans ?? demoBillingPlans;
  const findPrice = (key: string) => {
    for (const plan of plans) {
      const price = plan.prices.find((p) => p.key === key);
      if (price) return { plan, price };
    }
    return null;
  };
  const start = options.priceKey ? findPrice(options.priceKey) : null;

  const state: BillingState = {
    currency: "usd",
    plans,
    subscription: start
      ? {
          planKey: start.plan.key,
          priceKey: start.price.key,
          status: "active",
          amount: start.price.amount,
          interval: start.price.interval ?? null,
          currentPeriodEnd: iso(now + 18 * DAY),
          cancelAtPeriodEnd: false,
          scheduledChange: null,
        }
      : null,
    addons: [
      {
        key: "domain",
        name: "Custom domain",
        description: "Serve the app from your own address.",
        amount: 500,
        interval: "month",
        active: false,
      },
      {
        key: "support",
        name: "Priority support",
        description: "Answers within four working hours.",
        amount: 2900,
        interval: "month",
        active: false,
      },
    ],
    credits: {
      balance: 1240,
      unit: "AI credits",
      refillsAt: iso(now + 18 * DAY),
      usage: [
        { label: "Generations", used: 760, limit: 2000 },
        { label: "Voice minutes", used: 42 },
      ],
      packs: [
        { key: "credits-1000", credits: 1000, amount: 1000 },
        { key: "credits-5000", credits: 5000, amount: 4000, badge: "−20%" },
      ],
    },
    canManage: true,
    ...options.state,
  };

  let invoices: Invoice[] = start
    ? [0, 1, 2].map((month) => ({
        id: `in_demo_${month}`,
        number: `DEMO-000${3 - month}`,
        date: iso(now - (12 + month * 30) * DAY),
        amount: start.price.amount,
        currency: "usd",
        status: "paid" as const,
        description: `${start.plan.name}, ${start.price.interval === "year" ? "yearly" : "monthly"}`,
        url: "#",
      }))
    : [];

  const step = <T>(value: T) => wait(latency).then(() => structuredClone(value));
  const rank = (key?: string | null) => plans.findIndex((p) => p.key === key);
  const bill = (amount: number, description: string) => {
    invoices = [
      {
        id: `in_demo_${invoices.length + 10}`,
        number: `DEMO-00${invoices.length + 10}`,
        date: iso(Date.now()),
        amount,
        currency: state.currency,
        status: "paid",
        description,
        url: "#",
      },
      ...invoices,
    ];
  };

  const subscribe = (priceKey: string) => {
    const found = findPrice(priceKey);
    if (!found) throw new Error("That price is not in the catalog.");
    const trial = found.price.trialDays ? Date.now() + found.price.trialDays * DAY : null;
    state.subscription = {
      planKey: found.plan.key,
      priceKey,
      status: trial ? "trialing" : "active",
      amount: found.price.amount,
      interval: found.price.interval ?? null,
      currentPeriodEnd: iso(
        trial ?? Date.now() + (found.price.interval === "year" ? 365 : 30) * DAY,
      ),
      trialEndsAt: trial ? iso(trial) : null,
      cancelAtPeriodEnd: false,
      scheduledChange: null,
    };
    if (!trial) bill(found.price.amount, found.plan.name);
  };

  const unusedShare = () => {
    const end = state.subscription?.currentPeriodEnd;
    if (!end) return 0;
    const length = (state.subscription?.interval === "year" ? 365 : 30) * DAY;
    return Math.max(0, Math.min(1, (new Date(end).getTime() - Date.now()) / length));
  };

  return {
    getBilling: () => step(state),

    async previewChange(items) {
      await wait(latency);
      const share = unusedShare();
      const sub = state.subscription;
      const preview: ChangePreview = { currency: state.currency, lines: [], dueNow: 0 };
      for (const item of items) {
        if (item.kind === "plan") {
          const found = findPrice(item.priceKey);
          if (!found) continue;
          if (sub && rank(found.plan.key) < rank(sub.planKey)) {
            preview.scheduledAt = sub.currentPeriodEnd ?? null;
            preview.next = {
              amount: found.price.amount,
              at: sub.currentPeriodEnd ?? iso(Date.now()),
            };
            continue;
          }
          const credit = sub?.amount ? -Math.round(sub.amount * share) : 0;
          const charge = Math.round(found.price.amount * (sub ? share : 1));
          preview.lines.push({ label: `${found.plan.name}, remaining time`, amount: charge });
          if (credit)
            preview.lines.push({ label: "Unused time on the current plan", amount: credit });
          preview.dueNow += charge + credit;
          preview.next = {
            amount: found.price.amount,
            at: sub?.currentPeriodEnd ?? iso(Date.now() + 30 * DAY),
          };
        } else if (item.kind === "addon") {
          const addon = state.addons?.find((a) => a.key === item.key);
          if (!addon) continue;
          const amount = Math.round(addon.amount * share) * (item.on ? 1 : -1);
          preview.lines.push({ label: `${addon.name}, remaining time`, amount });
          preview.dueNow += Math.max(0, amount);
          const base =
            (sub?.amount ?? 0) +
            (state.addons ?? []).filter((a) => a.active).reduce((s, a) => s + a.amount, 0);
          preview.next = {
            amount: base + (item.on ? addon.amount : -addon.amount),
            at: sub?.currentPeriodEnd ?? iso(Date.now()),
          };
        } else {
          const pack = state.credits?.packs?.find((p) => p.key === item.packKey);
          if (!pack) continue;
          preview.lines.push({ label: `${pack.credits} credits`, amount: pack.amount });
          preview.dueNow += pack.amount;
        }
      }
      return preview;
    },

    async startCheckout(items) {
      await wait(latency);
      const answer = options.checkout?.(items);
      if (answer && !("completed" in answer)) return answer;
      for (const item of items) {
        if (item.kind === "plan") subscribe(item.priceKey);
        if (item.kind === "credits") await applyCredits(item.packKey);
      }
      return { completed: true };
    },

    async changePlan(priceKey) {
      await wait(latency);
      const sub = state.subscription;
      const found = findPrice(priceKey);
      if (!found) throw new Error("That price is not in the catalog.");
      if (!sub) {
        subscribe(priceKey);
        return structuredClone(state);
      }
      if (rank(found.plan.key) < rank(sub.planKey)) {
        sub.scheduledChange = {
          planKey: found.plan.key,
          priceKey,
          at: sub.currentPeriodEnd ?? iso(Date.now()),
        };
      } else {
        bill(Math.round(found.price.amount * unusedShare()), `${found.plan.name}, prorated`);
        Object.assign(sub, {
          planKey: found.plan.key,
          priceKey,
          amount: found.price.amount,
          interval: found.price.interval ?? null,
          scheduledChange: null,
        });
      }
      return structuredClone(state);
    },

    async setAddon(key, on) {
      await wait(latency);
      if (!state.subscription) throw new Error("Add-ons need a paid plan.");
      const addon = state.addons?.find((a) => a.key === key);
      if (!addon) throw new Error("That add-on is not in the catalog.");
      addon.active = on;
      if (on) bill(Math.round(addon.amount * unusedShare()), `${addon.name}, prorated`);
      return structuredClone(state);
    },

    async cancel() {
      await wait(latency);
      if (state.subscription) state.subscription.cancelAtPeriodEnd = true;
      return structuredClone(state);
    },

    async resume() {
      await wait(latency);
      if (state.subscription) {
        state.subscription.cancelAtPeriodEnd = false;
        state.subscription.scheduledChange = null;
      }
      return structuredClone(state);
    },

    listInvoices: () => step(invoices),

    async buyCredits(packKey) {
      await wait(latency);
      const answer = options.checkout?.([{ kind: "credits", packKey }]);
      if (answer && !("completed" in answer)) return answer;
      await applyCredits(packKey);
      return { completed: true };
    },

    openPortal: () => step({ url: "#billing-portal" }),
  };

  async function applyCredits(packKey: string) {
    const pack = state.credits?.packs?.find((p) => p.key === packKey);
    if (!pack || !state.credits) throw new Error("That pack is not in the catalog.");
    state.credits.balance += pack.credits;
    bill(pack.amount, `${pack.credits} credits`);
  }
}

export interface DemoPayoutsOptions {
  account?: Partial<PayoutAccount>;
  latency?: number;
}

/** A connected account with a balance and a few payouts, in forints. */
export function createDemoPayoutsAdapter(options: DemoPayoutsOptions = {}): PayoutsAdapter {
  const latency = options.latency ?? 300;
  const now = Date.now();
  const account: PayoutAccount = {
    id: "acct_demo",
    status: "active",
    name: "Halden & Co",
    country: "HU",
    defaultCurrency: "huf",
    chargesEnabled: true,
    payoutsEnabled: true,
    requirements: [],
    dashboardUrl: null,
    ...options.account,
  };
  const balance: PayoutBalance = {
    available: [{ amount: 18450000, currency: "huf" }],
    pending: [{ amount: 6320000, currency: "huf" }],
  };
  const payouts: Payout[] = [
    {
      id: "po_1",
      amount: 9800000,
      currency: "huf",
      status: "in_transit",
      arrivalDate: iso(now + 2 * DAY),
      destination: "OTP Bank •••• 4821",
    },
    {
      id: "po_2",
      amount: 12450000,
      currency: "huf",
      status: "paid",
      arrivalDate: iso(now - 5 * DAY),
      destination: "OTP Bank •••• 4821",
    },
    {
      id: "po_3",
      amount: 3100000,
      currency: "huf",
      status: "paid",
      arrivalDate: iso(now - 12 * DAY),
      destination: "OTP Bank •••• 4821",
      method: "instant",
    },
  ];
  const step = <T>(value: T) => wait(latency).then(() => structuredClone(value));
  return {
    getAccount: () => step(account),
    onboardingLink: () => step({ url: "#connect-onboarding" }),
    getBalance: () => step(balance),
    listPayouts: () => step(payouts),
  };
}
