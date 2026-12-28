// The sign-in flow's contract: what an app declares (`AuthSpec`, the `auth`
// section of its app.json) and what it plugs in (`AuthAdapter`). The flow
// draws every screen and handles every edge case once; the adapter only talks
// to the provider (Supabase, Better Auth, anything else). Plain TypeScript, no
// React, so the CLI and the manifest check read it too.

/** Ways in with an email address. Order matters: the first is the default tab. */
export const authMethods = ["password", "magicLink", "emailCode"] as const;
export type AuthMethod = (typeof authMethods)[number];

/** How the screen is laid out. */
export const authLayouts = ["centered", "split", "fullBleed"] as const;
export type AuthLayout = (typeof authLayouts)[number];
export const authFieldStyles = ["separate", "fused"] as const;
/** `separate`: each input on its own with its message under it. `fused`: one joined group, messages under the group. */
export type AuthFieldStyle = (typeof authFieldStyles)[number];

/** How a new account agrees to the terms: a box to tick, or a line under the button. */
export type AuthConsent = "checkbox" | "notice";

export interface AuthSignUpSpec {
  /** `checkbox` asks people to tick a box before the account is made. Default `notice`. */
  consent?: AuthConsent;
  /** Extra fields on the sign-up form. */
  fields?: "name"[];
}

/** A plan a visitor can pick before they have an account. */
export interface AuthPlan {
  /** As the pricing page calls it: `Pro`. */
  name: string;
  /** As the pricing page words it: `$128 a year`. Left out for a free plan. */
  price?: string;
  /** Where the plan goes on after signing in, when the link has no `next`: the checkout. */
  next?: string;
}

/**
 * The sign-in flow an app declares, in the `auth` section of its app.json
 * beside `signIn` and `protect`. Every key is optional: left out, the flow
 * offers a password sign-in, sign-up and reset, centred on the page.
 */
export interface AuthSpec {
  /** The route the flow lives on (`/auth`). Its views are `?view=…` on it. */
  signIn?: string;
  /** Where people land after signing in when nothing asked for a page. Default: `app.home`. */
  after?: string;
  /** Default `["password"]`. */
  methods?: AuthMethod[];
  /** Social sign-in, in the order shown: `google`, `github`, `apple`… */
  providers?: string[];
  /** `false` while sign-up is closed (invite-only): no sign-up view, no new accounts by link. */
  signUp?: false | AuthSignUpSpec;
  /**
   * While sign-up is closed, where someone without an invitation goes: a request form, a
   * waitlist, an https page. The sign-in view links to it, and a sign-up link that lands
   * on a closed flow says so and points here. Left out, the flow tells them to ask for an
   * invitation, so nobody hits a dead end.
   */
  access?: { href: string; label?: string };
  /**
   * The plans a pricing page links from, by the id in `?plan=`. The flow names the picked
   * plan and its price above the form, and goes on to its `next`.
   */
  plans?: Record<string, AuthPlan>;
  /** The terms and privacy pages a new account agrees to. */
  legal?: { terms?: string; privacy?: string };
  /** Default `centered`. */
  layout?: AuthLayout;
  /** Default `separate`: each input on its own, its message under it. `fused` joins them into one group. */
  fields?: AuthFieldStyle;
  /** The two-step code screen after a password, for accounts that turned it on. Default `true`. */
  twoFactor?: boolean;
  /** `minLength`: default 8, what both Supabase and Better Auth ask for out of the box. */
  password?: { minLength?: number };
}

/** The views of the flow, as they appear in `?view=`. */
export const authViews = [
  "sign-in",
  "sign-up",
  "forgot",
  "reset",
  "check-email",
  "two-factor",
] as const;
export type AuthView = (typeof authViews)[number];

/** Where a successful step leaves the person. */
export type AuthResult =
  /** Signed in: the flow goes on to `next`. */
  | { status: "signedIn" }
  /** The account exists but its address is not confirmed yet: a link is on its way. */
  | { status: "verifyEmail"; email: string }
  /** The password was right and the account asks for its second step. */
  | { status: "twoFactor" }
  /** A reset set the new password without signing in (Better Auth): sign in with it. */
  | { status: "passwordChanged" };

/**
 * What went wrong, in words the flow can translate. An adapter throws an
 * `AuthError` with one of these; anything else reads as `unknown` with its
 * message shown as is.
 */
export const authErrorCodes = [
  "invalid_credentials",
  "email_not_verified",
  "user_exists",
  "weak_password",
  "signup_closed",
  "invalid_code",
  "expired_link",
  "rate_limited",
  "provider_error",
  "network",
  "unknown",
] as const;
export type AuthErrorCode = (typeof authErrorCodes)[number];

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  /** Seconds until the provider takes another try, when it said. */
  readonly retryAfter?: number;
  constructor(code: AuthErrorCode, message?: string, options: { retryAfter?: number } = {}) {
    super(message ?? code);
    this.name = "AuthError";
    this.code = code;
    this.retryAfter = options.retryAfter;
  }
}

/** Where to go once the step is done, already checked to be a path on this site. */
export interface AuthNext {
  next: string;
}

/**
 * What the flow calls. Every group is optional: leave one out and the screens
 * that need it are not offered, so an app never shows a way in that cannot
 * work. The account settings (`AccountAdapter`) are the other half: the
 * provider factories return both.
 */
export interface AuthAdapter {
  password?: {
    signIn(input: { email: string; password: string } & AuthNext): Promise<AuthResult>;
    signUp?(
      input: { email: string; password: string; name?: string } & AuthNext,
    ): Promise<AuthResult>;
    /** Emails a link back to the flow's `reset` view. */
    requestReset?(input: { email: string }): Promise<void>;
    /** Sets the new password. `token` is the reset link's, for providers that put one in the URL. */
    reset?(input: { password: string; token: string | null } & AuthNext): Promise<AuthResult>;
  };
  /** A sign-in email: a link, a code, or both in one message. */
  email?: {
    send(input: { email: string; name?: string; createUser: boolean } & AuthNext): Promise<void>;
    /** Signs in with the code from that email. */
    verifyCode?(input: { email: string; code: string } & AuthNext): Promise<AuthResult>;
  };
  /** Social sign-in. Usually a redirect to the provider: it may never resolve. */
  providers?: {
    signIn(input: { provider: string } & AuthNext): Promise<void>;
  };
  /** Sends the confirmation email again. */
  resendVerification?(input: { email: string } & AuthNext): Promise<void>;
  twoFactor?: {
    verify(input: { code: string; trustDevice: boolean } & AuthNext): Promise<AuthResult>;
    verifyBackupCode?(input: { code: string } & AuthNext): Promise<AuthResult>;
    /** Offer "Trust this device" (Better Auth has it; Supabase does not). */
    trustDevice?: boolean;
  };
  /** For "Use another account" on the two-step screen. */
  signOut?(): Promise<void>;
}

/** The spec with every default filled in, as the flow reads it. */
export interface ResolvedAuthSpec {
  signIn: string;
  after: string;
  methods: AuthMethod[];
  providers: string[];
  signUp: false | Required<AuthSignUpSpec>;
  access?: { href: string; label?: string };
  plans: Record<string, AuthPlan>;
  legal: { terms?: string; privacy?: string };
  layout: AuthLayout;
  fields: AuthFieldStyle;
  twoFactor: boolean;
  minPasswordLength: number;
}

/** Fills in the defaults: what the flow does with keys an app leaves out. */
export function resolveAuthSpec(spec: AuthSpec = {}, home = "/"): ResolvedAuthSpec {
  const methods = (spec.methods ?? ["password"]).filter((m, i, all) => all.indexOf(m) === i);
  return {
    signIn: spec.signIn ?? "/auth",
    after: spec.after ?? home,
    methods: methods.length ? methods : ["password"],
    providers: spec.providers ?? [],
    signUp:
      spec.signUp === false
        ? false
        : { consent: spec.signUp?.consent ?? "notice", fields: spec.signUp?.fields ?? [] },
    access: spec.access,
    plans: spec.plans ?? {},
    legal: spec.legal ?? {},
    layout: spec.layout ?? "centered",
    fields: spec.fields ?? "separate",
    twoFactor: spec.twoFactor ?? true,
    minPasswordLength: spec.password?.minLength ?? 8,
  };
}

/**
 * A `next` that stays on this site: a path starting with one `/`. Anything
 * else (another origin, `//evil.example`, `javascript:`) falls back, so a
 * crafted sign-in link can never send people away after they sign in.
 */
export function safeAuthNext(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  for (const ch of value) if (ch.charCodeAt(0) < 32) return fallback;
  return value;
}

/** Other spellings of a view, from older links and other sign-in pages. */
const VIEW_ALIASES: Record<string, AuthView> = {
  signup: "sign-up",
  register: "sign-up",
  signin: "sign-in",
  login: "sign-in",
  "forgot-password": "forgot",
};

/** The view in a `?view=` value, or `null` for anything the flow does not have. `signup` and `register` mean `sign-up`. */
export function parseAuthView(value: string | null | undefined): AuthView | null {
  if (value && Object.hasOwn(VIEW_ALIASES, value)) return VIEW_ALIASES[value];
  return (authViews as readonly string[]).includes(value ?? "") ? (value as AuthView) : null;
}

/** A page's query: the browser's, or the `searchParams` a Next.js page gets. */
export type AuthSearch = URLSearchParams | Record<string, string | string[] | undefined>;

function readSearch(search: AuthSearch, key: string): string | null {
  if (search instanceof URLSearchParams) return search.get(key);
  const value = Object.hasOwn(search, key) ? search[key] : undefined;
  return (Array.isArray(value) ? value[0] : value) ?? null;
}

/**
 * The view a link asks for, or `null` when it names none: the one rule for every app, so a
 * sign-up link never opens the sign-in form. Reads `?view=`, the older `?state=` and
 * `?mode=`, and `?signup` with or without a value. Use it on the server for the page's
 * title.
 */
export function authViewFrom(search: AuthSearch): AuthView | null {
  for (const key of ["view", "state", "mode"]) {
    const view = parseAuthView(readSearch(search, key));
    if (view) return view;
  }
  return readSearch(search, "signup") === null ? null : "sign-up";
}

/** The plan a link names in `?plan=`, or `null` when the app has no such plan. */
export function authPlanFrom(
  search: AuthSearch,
  plans: Record<string, AuthPlan> = {},
): AuthPlan | null {
  const id = readSearch(search, "plan");
  return id && Object.hasOwn(plans, id) ? plans[id] : null;
}

/**
 * The link to one view of the flow, for every CTA outside it: a header's Sign up or Get
 * started goes to `authHref(spec, "sign-up")` (`/auth?view=sign-up`), never to the bare
 * sign-in page. `next` is where to land afterwards. A pricing card names its `plan`, an id
 * from `auth.plans`.
 */
export function authHref(
  spec: { signIn?: string } = {},
  view: AuthView = "sign-in",
  next?: string,
  plan?: string,
): string {
  const params = new URLSearchParams();
  if (view !== "sign-in") params.set("view", view);
  if (plan) params.set("plan", plan);
  if (next) params.set("next", next);
  const query = params.toString();
  return `${spec.signIn ?? "/auth"}${query ? `?${query}` : ""}`;
}
