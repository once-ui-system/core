import type {
  BillingInterval,
  InvoiceStatus,
  PayoutAccountStatus,
  PayoutStatus,
  SubscriptionStatus,
} from "./types.js";

/**
 * Every string the billing blocks show. Pass a partial object as `labels`
 * (on `BillingProvider`, or on a single block) and the rest keeps its
 * default; `billingLabelsHu` is the Hungarian set, ready to pass whole.
 * `formatMoney` and `formatDate` follow the set's locale.
 */
export interface BillingLabels {
  common: {
    close: string;
    cancel: string;
    confirm: string;
    retry: string;
    failed: string;
    loading: string;
    done: string;
  };
  interval: {
    toggle: string;
    month: string;
    year: string;
    /** "/ month" after a price. */
    per: Record<BillingInterval, string>;
    oneTime: string;
  };
  plans: {
    title: string;
    current: string;
    choose: string;
    upgrade: string;
    downgrade: string;
    free: string;
    trial: (days: number) => string;
    scheduled: (date: string) => string;
    noManage: string;
  };
  status: Record<SubscriptionStatus, string>;
  overview: {
    title: string;
    plan: string;
    renews: string;
    nextPayment: string;
    ends: string;
    trialEnds: string;
    scheduled: (plan: string, date: string) => string;
    keepCurrent: string;
    pastDue: string;
    pastDueBody: string;
    updatePayment: string;
    cancelPlan: string;
    cancelTitle: string;
    cancelBody: (date: string) => string;
    cancelConfirm: string;
    cancelled: string;
    resume: string;
    resumed: string;
    manage: string;
    freeBody: string;
  };
  change: {
    title: string;
    dueNow: string;
    next: (date: string) => string;
    scheduledAt: (date: string) => string;
    confirm: string;
    changed: string;
  };
  checkout: {
    title: string;
    secure: string;
    complete: string;
    completeBody: string;
    noEmbed: string;
  };
  addons: {
    title: string;
    needsPlan: string;
    on: string;
    off: string;
    turnedOn: (name: string) => string;
    turnedOff: (name: string) => string;
  };
  credits: {
    title: string;
    unit: string;
    balance: string;
    refills: (date: string) => string;
    buy: string;
    buyOne: string;
    pack: (credits: string) => string;
    usage: string;
    unlimited: string;
    of: (used: string, limit: string) => string;
  };
  invoices: {
    title: string;
    empty: string;
    view: string;
    pdf: string;
    status: Record<InvoiceStatus, string>;
    sellerInfo: string;
  };
  payouts: {
    accountTitle: string;
    status: Record<PayoutAccountStatus, string>;
    setUp: string;
    continueSetUp: string;
    needs: string;
    dueBy: (date: string) => string;
    dashboard: string;
    chargesOn: string;
    payoutsOn: string;
    balanceTitle: string;
    available: string;
    pending: string;
    pendingInfo: string;
    listTitle: string;
    empty: string;
    arrives: (date: string) => string;
    arrived: (date: string) => string;
    instant: string;
    payoutStatus: Record<PayoutStatus, string>;
  };
  upgrade: {
    title: (feature: string) => string;
    body: string;
    action: string;
  };
  formatMoney: (amount: number, currency: string) => string;
  formatDate: (iso: string) => string;
  formatNumber: (value: number) => string;
}

/** Currencies Stripe sends without minor units: 500 JPY is 500 yen. */
const ZERO_DECIMAL = new Set([
  "bif",
  "clp",
  "djf",
  "gnf",
  "jpy",
  "kmf",
  "krw",
  "mga",
  "pyg",
  "rwf",
  "ugx",
  "vnd",
  "vuv",
  "xaf",
  "xof",
  "xpf",
]);

/** A minor-unit amount as the currency's major units: 1900 USD is 19. */
export function toMajorUnits(amount: number, currency: string): number {
  return ZERO_DECIMAL.has(currency.toLowerCase()) ? amount : amount / 100;
}

const formatMoney = (locale: string) => (amount: number, currency: string) => {
  const major = toMajorUnits(amount, currency);
  const whole = Number.isInteger(major);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: whole ? 0 : undefined,
      maximumFractionDigits: whole ? 0 : undefined,
    }).format(major);
  } catch {
    return `${major} ${currency.toUpperCase()}`;
  }
};

const formatDate = (locale: string) => (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
};

const formatNumber = (locale: string) => (value: number) => value.toLocaleString(locale);

export const defaultBillingLabels: BillingLabels = {
  common: {
    close: "Close",
    cancel: "Cancel",
    confirm: "Confirm",
    retry: "Retry",
    failed: "Something went wrong. Try again.",
    loading: "Loading",
    done: "Done",
  },
  interval: {
    toggle: "Billing period",
    month: "Monthly",
    year: "Yearly",
    per: { day: "/ day", week: "/ week", month: "/ month", year: "/ year" },
    oneTime: "one time",
  },
  plans: {
    title: "Plans",
    current: "Current plan",
    choose: "Choose",
    upgrade: "Upgrade",
    downgrade: "Downgrade",
    free: "Free",
    trial: (days) => `${days}-day free trial`,
    scheduled: (date) => `Starts ${date}`,
    noManage: "Only owners and admins can change the plan.",
  },
  status: {
    trialing: "Trial",
    active: "Active",
    past_due: "Payment failed",
    unpaid: "Unpaid",
    incomplete: "Awaiting payment",
    incomplete_expired: "Expired",
    paused: "Paused",
    canceled: "Cancelled",
  },
  overview: {
    title: "Billing",
    plan: "Plan",
    renews: "Renews",
    nextPayment: "Next payment",
    ends: "Ends",
    trialEnds: "Trial ends",
    scheduled: (plan, date) => `Moves to ${plan} on ${date}`,
    keepCurrent: "Keep current plan",
    pastDue: "Your last payment failed",
    pastDueBody: "Update your payment details to keep your plan.",
    updatePayment: "Update payment",
    cancelPlan: "Cancel plan",
    cancelTitle: "Cancel your plan?",
    cancelBody: (date) => `You keep everything until ${date}, then move to the free plan.`,
    cancelConfirm: "Cancel plan",
    cancelled: "Your plan ends at the end of the period",
    resume: "Keep my plan",
    resumed: "Your plan renews as before",
    manage: "Manage in Stripe",
    freeBody: "No subscription",
  },
  change: {
    title: "Confirm the change",
    dueNow: "Due today",
    next: (date) => `Next invoice, ${date}`,
    scheduledAt: (date) => `Takes effect on ${date}. Nothing is charged today.`,
    confirm: "Confirm",
    changed: "Plan changed",
  },
  checkout: {
    title: "Checkout",
    secure: "Payment is handled by Stripe",
    complete: "Payment received",
    completeBody: "Your plan is ready to use.",
    noEmbed: "Checkout could not open here.",
  },
  addons: {
    title: "Add-ons",
    needsPlan: "Add-ons need a paid plan",
    on: "On",
    off: "Off",
    turnedOn: (name) => `${name} is on`,
    turnedOff: (name) => `${name} is off`,
  },
  credits: {
    title: "Credits",
    unit: "credits",
    balance: "Balance",
    refills: (date) => `Included credits refill on ${date}`,
    buy: "Buy credits",
    buyOne: "Buy",
    pack: (credits) => `${credits} credits`,
    usage: "Usage this period",
    unlimited: "No limit",
    of: (used, limit) => `${used} of ${limit}`,
  },
  invoices: {
    title: "Invoices",
    empty: "No invoices yet",
    view: "View",
    pdf: "PDF",
    status: {
      draft: "Draft",
      open: "Due",
      paid: "Paid",
      void: "Void",
      uncollectible: "Uncollectible",
    },
    sellerInfo:
      "Payments are processed by Stripe. Invoices and receipts may come from Link, Stripe's checkout, which also handles tax.",
  },
  payouts: {
    accountTitle: "Payout account",
    status: {
      none: "Not set up",
      onboarding: "Setup not finished",
      restricted: "Action needed",
      active: "Active",
    },
    setUp: "Set up payouts",
    continueSetUp: "Continue setup",
    needs: "Stripe still needs",
    dueBy: (date) => `Due by ${date}`,
    dashboard: "Open Stripe Dashboard",
    chargesOn: "Payments",
    payoutsOn: "Payouts",
    balanceTitle: "Balance",
    available: "Available",
    pending: "On the way",
    pendingInfo: "Payments wait a few days before they can be paid out.",
    listTitle: "Payouts",
    empty: "No payouts yet",
    arrives: (date) => `Arrives ${date}`,
    arrived: (date) => `Arrived ${date}`,
    instant: "Instant",
    payoutStatus: {
      paid: "Paid",
      pending: "Pending",
      in_transit: "On the way",
      canceled: "Cancelled",
      failed: "Failed",
    },
  },
  upgrade: {
    title: (feature) => `${feature} is on a paid plan`,
    body: "Upgrade to use it. Everyone in the organization gets it.",
    action: "See plans",
  },
  formatMoney: formatMoney("en-US"),
  formatDate: formatDate("en-GB"),
  formatNumber: formatNumber("en-US"),
};

export const billingLabelsHu: BillingLabels = {
  common: {
    close: "Bezárás",
    cancel: "Mégse",
    confirm: "Megerősítés",
    retry: "Újra",
    failed: "Valami hiba történt. Próbáld újra.",
    loading: "Betöltés",
    done: "Kész",
  },
  interval: {
    toggle: "Számlázási időszak",
    month: "Havi",
    year: "Éves",
    per: { day: "/ nap", week: "/ hét", month: "/ hó", year: "/ év" },
    oneTime: "egyszeri",
  },
  plans: {
    title: "Csomagok",
    current: "Jelenlegi csomag",
    choose: "Kiválasztás",
    upgrade: "Váltás nagyobbra",
    downgrade: "Váltás kisebbre",
    free: "Ingyenes",
    trial: (days) => `${days} nap ingyenes próba`,
    scheduled: (date) => `Indul: ${date}`,
    noManage: "A csomagot csak a tulajdonosok és az adminok módosíthatják.",
  },
  status: {
    trialing: "Próbaidő",
    active: "Aktív",
    past_due: "Sikertelen fizetés",
    unpaid: "Kifizetetlen",
    incomplete: "Fizetésre vár",
    incomplete_expired: "Lejárt",
    paused: "Szüneteltetve",
    canceled: "Lemondva",
  },
  overview: {
    title: "Számlázás",
    plan: "Csomag",
    renews: "Megújul",
    nextPayment: "Következő fizetés",
    ends: "Lejár",
    trialEnds: "A próbaidő vége",
    scheduled: (plan, date) => `${date}-tól ${plan}`,
    keepCurrent: "Maradok a mostani csomagnál",
    pastDue: "Az utolsó fizetés nem sikerült",
    pastDueBody: "Frissítsd a fizetési adataidat, hogy megmaradjon a csomagod.",
    updatePayment: "Fizetési adatok frissítése",
    cancelPlan: "Csomag lemondása",
    cancelTitle: "Lemondod a csomagot?",
    cancelBody: (date) => `${date}-ig mindent megtartasz, utána az ingyenes csomagra váltasz.`,
    cancelConfirm: "Csomag lemondása",
    cancelled: "A csomagod az időszak végén lejár",
    resume: "Megtartom a csomagot",
    resumed: "A csomagod a szokásos módon megújul",
    manage: "Kezelés a Stripe-ban",
    freeBody: "Nincs előfizetés",
  },
  change: {
    title: "Változtatás megerősítése",
    dueNow: "Ma fizetendő",
    next: (date) => `Következő számla: ${date}`,
    scheduledAt: (date) => `${date}-tól érvényes. Ma nem terhelünk semmit.`,
    confirm: "Megerősítés",
    changed: "Csomag módosítva",
  },
  checkout: {
    title: "Fizetés",
    secure: "A fizetést a Stripe kezeli",
    complete: "Fizetés beérkezett",
    completeBody: "A csomagod már használható.",
    noEmbed: "A fizetési oldal itt nem nyílt meg.",
  },
  addons: {
    title: "Kiegészítők",
    needsPlan: "A kiegészítőkhöz fizetős csomag kell",
    on: "Be",
    off: "Ki",
    turnedOn: (name) => `${name} bekapcsolva`,
    turnedOff: (name) => `${name} kikapcsolva`,
  },
  credits: {
    title: "Kreditek",
    unit: "kredit",
    balance: "Egyenleg",
    refills: (date) => `A csomagban lévő kreditek ekkor töltődnek újra: ${date}`,
    buy: "Kredit vásárlása",
    buyOne: "Megveszem",
    pack: (credits) => `${credits} kredit`,
    usage: "Felhasználás ebben az időszakban",
    unlimited: "Korlátlan",
    of: (used, limit) => `${used} / ${limit}`,
  },
  invoices: {
    title: "Számlák",
    empty: "Még nincs számla",
    view: "Megnyitás",
    pdf: "PDF",
    status: {
      draft: "Piszkozat",
      open: "Fizetendő",
      paid: "Fizetve",
      void: "Érvénytelen",
      uncollectible: "Behajthatatlan",
    },
    sellerInfo:
      "A fizetést a Stripe kezeli. A számlákat és nyugtákat a Link, a Stripe fizetési szolgáltatása is küldheti, és az adót is ő intézi.",
  },
  payouts: {
    accountTitle: "Kifizetési fiók",
    status: {
      none: "Nincs beállítva",
      onboarding: "A beállítás nincs kész",
      restricted: "Teendő van",
      active: "Aktív",
    },
    setUp: "Kifizetések beállítása",
    continueSetUp: "Beállítás folytatása",
    needs: "A Stripe-nak még kell",
    dueBy: (date) => `Határidő: ${date}`,
    dashboard: "Stripe irányítópult megnyitása",
    chargesOn: "Fizetések",
    payoutsOn: "Kifizetések",
    balanceTitle: "Egyenleg",
    available: "Kifizethető",
    pending: "Úton",
    pendingInfo: "A befizetések pár napig várnak, mielőtt kifizethetők.",
    listTitle: "Kifizetések",
    empty: "Még nincs kifizetés",
    arrives: (date) => `Érkezik: ${date}`,
    arrived: (date) => `Megérkezett: ${date}`,
    instant: "Azonnali",
    payoutStatus: {
      paid: "Kifizetve",
      pending: "Függőben",
      in_transit: "Úton",
      canceled: "Visszavonva",
      failed: "Sikertelen",
    },
  },
  upgrade: {
    title: (feature) => `${feature}: fizetős csomagban érhető el`,
    body: "Válts csomagot a használatához. A szervezetben mindenki megkapja.",
    action: "Csomagok",
  },
  formatMoney: formatMoney("hu-HU"),
  formatDate: formatDate("hu-HU"),
  formatNumber: formatNumber("hu-HU"),
};
