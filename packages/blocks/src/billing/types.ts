/**
 * The billing blocks never load Stripe.js and know nothing about Stripe's
 * API. They read and write through an adapter the app supplies (Stack's
 * billing slice serves one over its routes), and every method past
 * `getBilling` is optional: leave one out and the control that needs it is
 * not rendered, so an app never shows a button that cannot work.
 *
 * Amounts are integers in the currency's minor unit, as Stripe sends them:
 * 1900 is 19.00 USD, 990000 is 9 900 HUF.
 */

export type BillingInterval = "day" | "week" | "month" | "year";

/** An amount with its currency (ISO code, any case). */
export interface Money {
  amount: number;
  currency: string;
}

export interface PlanPrice {
  /** The key the adapter takes back (the catalog key, or a Stripe lookup key). */
  key: string;
  amount: number;
  /** Defaults to the billing state's currency. */
  currency?: string;
  /** Absent for a one-time price. */
  interval?: BillingInterval;
  /** A metered part of the plan in words: "5,000 calls included, then $0.003 each". */
  usage?: string;
  /** Days of free trial a new subscription on this price starts with. */
  trialDays?: number;
}

export interface BillingPlan {
  key: string;
  name: string;
  /** One line under the name. */
  description?: string;
  /** What the plan unlocks, one line each, shown with a check. */
  features?: string[];
  /** Empty for a free plan. */
  prices: PlanPrice[];
  /** The plan an organization without a subscription is on. */
  free?: boolean;
  /** A short tag beside the name ("Popular"). */
  badge?: string;
}

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "unpaid"
  | "incomplete"
  | "incomplete_expired"
  | "paused"
  | "canceled";

export interface ScheduledChange {
  planKey: string;
  priceKey?: string;
  /** When it takes effect (ISO date), usually the end of the period. */
  at: string;
}

export interface BillingSubscription {
  planKey: string;
  priceKey?: string | null;
  status: SubscriptionStatus;
  /** What the next renewal costs, when known. */
  amount?: number | null;
  interval?: BillingInterval | null;
  currentPeriodEnd?: string | null;
  /** Ends at `currentPeriodEnd` instead of renewing. */
  cancelAtPeriodEnd?: boolean;
  trialEndsAt?: string | null;
  /** A downgrade or interval change waiting for the period to end. */
  scheduledChange?: ScheduledChange | null;
}

export interface BillingAddon {
  key: string;
  name: string;
  description?: string;
  amount: number;
  currency?: string;
  interval?: BillingInterval;
  active: boolean;
}

export interface CreditPack {
  key: string;
  /** How many credits the pack adds. */
  credits: number;
  amount: number;
  currency?: string;
  badge?: string;
}

export interface CreditUsage {
  label: string;
  used: number;
  /** Leave out for usage with no cap. */
  limit?: number | null;
}

export interface CreditBalance {
  balance: number;
  /** What one credit is called, plural ("credits", "AI minutes"). Default: the label. */
  unit?: string;
  packs?: CreditPack[];
  usage?: CreditUsage[];
  /** When included credits refill (ISO date). */
  refillsAt?: string | null;
}

export interface BillingState {
  /** The currency prices default to. */
  currency: string;
  plans: BillingPlan[];
  /** Null on the free plan. */
  subscription: BillingSubscription | null;
  addons?: BillingAddon[];
  credits?: CreditBalance | null;
  /** False for members who may look but not change billing. Default true. */
  canManage?: boolean;
}

/** One thing a person buys or changes. A checkout may hold a plan and add-ons. */
export type BillingItem =
  | { kind: "plan"; priceKey: string }
  | { kind: "addon"; key: string; on: boolean }
  | { kind: "credits"; packKey: string };

export interface ChangePreviewLine {
  label: string;
  /** Negative for a credit from unused time. */
  amount: number;
}

/** What a change costs before it is confirmed (Stripe's invoice preview). */
export interface ChangePreview {
  currency: string;
  lines: ChangePreviewLine[];
  /** Charged now: the prorated amount, or the first payment. */
  dueNow: number;
  /** The next regular invoice after the change. */
  next?: { amount: number; at: string } | null;
  /** Takes effect at the end of the period instead of now (a downgrade). */
  scheduledAt?: string | null;
}

/**
 * How a purchase continues. `clientSecret` mounts Stripe's embedded Checkout
 * in the dialog, `url` leaves for hosted Checkout, and `completed` means the
 * adapter finished it without a payment page (mock mode, or a change paid
 * with the card already on file).
 */
export type CheckoutStart = { clientSecret: string } | { url: string } | { completed: true };

export type InvoiceStatus = "draft" | "open" | "paid" | "void" | "uncollectible";

export interface Invoice {
  id: string;
  number?: string | null;
  /** ISO date it was issued. */
  date: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  /** "Pro, monthly". */
  description?: string | null;
  /** The hosted invoice page (Link's, under Managed Payments). */
  url?: string | null;
  pdfUrl?: string | null;
}

export interface BillingAdapter {
  getBilling(): Promise<BillingState>;
  /** What a change would cost now and from the next invoice. */
  previewChange?(items: BillingItem[]): Promise<ChangePreview>;
  /** Starts a purchase: a new subscription, or a one-off. */
  startCheckout?(items: BillingItem[]): Promise<CheckoutStart>;
  /** Moves an existing subscription to another price. Upgrades now, downgrades at period end. */
  changePlan?(priceKey: string): Promise<BillingState | void>;
  /** Turns an add-on on or off on the existing subscription, prorated. */
  setAddon?(key: string, on: boolean): Promise<BillingState | void>;
  /** Cancels at the end of the period. */
  cancel?(): Promise<BillingState | void>;
  /** Undoes a pending cancel, or a scheduled change. */
  resume?(): Promise<BillingState | void>;
  listInvoices?(): Promise<Invoice[]>;
  /** Buys a credit pack. Falls back to `startCheckout` with a credits item. */
  buyCredits?(packKey: string): Promise<CheckoutStart>;
  /** Stripe's customer portal, for anything the blocks do not cover. */
  openPortal?(): Promise<{ url: string }>;
}

/* ------------------------------------------------------------------ */
/* Payouts: a seller's connected account (Stripe Connect)              */
/* ------------------------------------------------------------------ */

/**
 * `none`: no account yet. `onboarding`: details still being entered.
 * `restricted`: Stripe needs something before money moves. `active`: paid out.
 */
export type PayoutAccountStatus = "none" | "onboarding" | "restricted" | "active";

export interface PayoutAccount {
  id?: string | null;
  status: PayoutAccountStatus;
  /** The business name on the account. */
  name?: string | null;
  country?: string | null;
  defaultCurrency?: string | null;
  chargesEnabled?: boolean;
  payoutsEnabled?: boolean;
  /** What Stripe still needs, in words ("Bank account", "ID document"). */
  requirements?: string[];
  /** When the requirements are due (ISO date). */
  dueBy?: string | null;
  /** The account's own Stripe Dashboard, for accounts that have one. */
  dashboardUrl?: string | null;
}

export interface PayoutBalance {
  available: Money[];
  pending: Money[];
}

export type PayoutStatus = "paid" | "pending" | "in_transit" | "canceled" | "failed";

export interface Payout {
  id: string;
  amount: number;
  currency: string;
  status: PayoutStatus;
  /** ISO date the money arrives (or arrived). */
  arrivalDate: string;
  method?: "standard" | "instant";
  /** "•••• 4242", "OTP Bank". */
  destination?: string | null;
  failureMessage?: string | null;
}

export interface PayoutsAdapter {
  getAccount(): Promise<PayoutAccount>;
  /** A link to Stripe's onboarding for this account (hosted). */
  onboardingLink?(): Promise<{ url: string }>;
  getBalance?(): Promise<PayoutBalance>;
  listPayouts?(): Promise<Payout[]>;
}
