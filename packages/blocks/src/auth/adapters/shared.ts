import type { AuthErrorCode } from "../types.js";

/** Where the provider sends people back to, and the paths the flow lives on. */
export interface AuthAdapterRoutes {
  /** The site's origin. Default: `window.location.origin`. */
  origin?: string;
  /** The flow's route. Default `/auth`. */
  signIn?: string;
  /** The app's route that finishes a link or provider sign-in. Default `/auth/callback`. */
  callback?: string;
}

export function routesOf(routes: AuthAdapterRoutes = {}) {
  const origin = () =>
    routes.origin ?? (typeof window === "undefined" ? "" : window.location.origin);
  const signIn = routes.signIn ?? "/auth";
  const callback = routes.callback ?? "/auth/callback";
  return {
    origin,
    signIn,
    /** The callback URL that goes on to `next` once it has the session. */
    callbackTo: (next: string) => `${origin()}${callback}?next=${encodeURIComponent(next)}`,
    /** The flow's reset view, as a full URL. */
    resetView: () => `${origin()}${signIn}?view=reset`,
  };
}

/** The first rule whose pattern matches the provider's code or message. */
export function codeFrom(
  rules: [RegExp, AuthErrorCode][],
  code: string | undefined,
  message: string | undefined,
  status: number | undefined,
): AuthErrorCode {
  if (status === 429) return "rate_limited";
  const text = `${code ?? ""} ${message ?? ""}`;
  for (const [pattern, mapped] of rules) if (pattern.test(text)) return mapped;
  if (status !== undefined && status >= 500) return "network";
  return "unknown";
}
