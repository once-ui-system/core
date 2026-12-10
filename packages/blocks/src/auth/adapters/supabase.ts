import { type AuthAdapter, AuthError, type AuthErrorCode, type AuthResult } from "../types.js";
import { type AuthAdapterRoutes, codeFrom, routesOf } from "./shared.js";

/**
 * The parts of a Supabase browser client (`@supabase/supabase-js` 2.x) the
 * flow calls. Typed by shape, so blocks needs no Supabase dependency: pass the
 * app's `createBrowserClient(...)` as is.
 */
type SbError = { message: string; code?: string; status?: number } | null;
type SbResult<T = unknown> = Promise<{ data: T; error: SbError }>;
export interface SupabaseAuthClient {
  auth: {
    signInWithPassword(input: { email: string; password: string }): SbResult;
    signUp(input: {
      email: string;
      password: string;
      options?: { emailRedirectTo?: string; data?: Record<string, unknown> };
    }): SbResult<{ session: unknown | null }>;
    signInWithOtp(input: {
      email: string;
      options?: {
        emailRedirectTo?: string;
        shouldCreateUser?: boolean;
        data?: Record<string, unknown>;
      };
    }): SbResult;
    verifyOtp(input: { email: string; token: string; type: "email" }): SbResult;
    signInWithOAuth(input: { provider: never; options?: { redirectTo?: string } }): SbResult;
    resend(input: {
      type: "signup";
      email: string;
      options?: { emailRedirectTo?: string };
    }): SbResult;
    resetPasswordForEmail(email: string, options?: { redirectTo?: string }): SbResult;
    updateUser(input: { password: string }): SbResult;
    signOut(): SbResult | Promise<{ error: SbError }>;
    mfa: {
      getAuthenticatorAssuranceLevel(): SbResult<{
        currentLevel: string | null;
        nextLevel: string | null;
      } | null>;
      listFactors(): SbResult<{ totp?: { id: string }[] } | null>;
      challengeAndVerify(input: { factorId: string; code: string }): SbResult;
    };
  };
}

const RULES: [RegExp, AuthErrorCode][] = [
  [/invalid_credentials|Invalid login credentials/i, "invalid_credentials"],
  [/email_not_confirmed|Email not confirmed/i, "email_not_verified"],
  [/user_already_exists|email_exists|already registered/i, "user_exists"],
  [/weak_password|same_password|Password should/i, "weak_password"],
  [/signup_disabled|Signups not allowed|otp_disabled|email_provider_disabled/i, "signup_closed"],
  [/otp_expired|flow_state_expired|expired/i, "expired_link"],
  [/mfa_verification_failed|invalid.*(otp|code|token)|Token has/i, "invalid_code"],
  [/over_.*rate_limit|rate limit|For security purposes/i, "rate_limited"],
  [/provider|oauth/i, "provider_error"],
];

function fail(error: NonNullable<SbError>): never {
  const code = codeFrom(RULES, error.code, error.message, error.status);
  const wait = /after (\d+) seconds?/i.exec(error.message)?.[1];
  throw new AuthError(code, error.message, { retryAfter: wait ? Number(wait) : undefined });
}

export interface SupabaseAuthOptions extends AuthAdapterRoutes {
  /** Show the two-step screen for accounts with a TOTP factor. Default `true`. */
  twoFactor?: boolean;
}

/**
 * An `AuthAdapter` on a Supabase browser client. Links and providers come back
 * through the app's callback route (`/auth/callback`, which exchanges the code
 * and goes on to `next`); a reset link goes on to the flow's reset view with a
 * session, so `reset` only sets the password.
 */
export function supabaseAuthAdapter(
  supabase: SupabaseAuthClient,
  options: SupabaseAuthOptions = {},
): AuthAdapter {
  const routes = routesOf(options);
  const auth = supabase.auth;

  const afterPassword = async (): Promise<AuthResult> => {
    if (options.twoFactor === false) return { status: "signedIn" };
    const { data } = await auth.mfa.getAuthenticatorAssuranceLevel();
    if (data?.nextLevel === "aal2" && data.currentLevel !== "aal2") return { status: "twoFactor" };
    return { status: "signedIn" };
  };

  return {
    password: {
      async signIn({ email, password }) {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) fail(error);
        return afterPassword();
      },
      async signUp({ email, password, name, next }) {
        const { data, error } = await auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: routes.callbackTo(next),
            data: name ? { name, full_name: name } : undefined,
          },
        });
        if (error) fail(error);
        // With confirmations on, there is a user but no session until the link.
        return data?.session ? { status: "signedIn" } : { status: "verifyEmail", email };
      },
      async requestReset({ email }) {
        // The callback exchanges the code, then opens the reset view signed in.
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: routes.callbackTo(`${routes.signIn}?view=reset`),
        });
        if (error) fail(error);
      },
      async reset({ password }) {
        const { error } = await auth.updateUser({ password });
        if (error) fail(error);
        return afterPassword();
      },
    },
    email: {
      async send({ email, name, createUser, next }) {
        const { error } = await auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: routes.callbackTo(next),
            shouldCreateUser: createUser,
            data: name ? { name, full_name: name } : undefined,
          },
        });
        if (error) fail(error);
      },
      async verifyCode({ email, code }) {
        const { error } = await auth.verifyOtp({ email, token: code, type: "email" });
        if (error) fail(error);
        return afterPassword();
      },
    },
    providers: {
      async signIn({ provider, next }) {
        const { error } = await auth.signInWithOAuth({
          provider: provider as never,
          options: { redirectTo: routes.callbackTo(next) },
        });
        if (error) fail(error);
      },
    },
    async resendVerification({ email, next }) {
      const { error } = await auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: routes.callbackTo(next) },
      });
      if (error) fail(error);
    },
    twoFactor:
      options.twoFactor === false
        ? undefined
        : {
            async verify({ code }) {
              const { data, error: listError } = await auth.mfa.listFactors();
              if (listError) fail(listError);
              const factor = data?.totp?.[0];
              if (!factor) return { status: "signedIn" };
              const { error } = await auth.mfa.challengeAndVerify({ factorId: factor.id, code });
              if (error) fail(error);
              return { status: "signedIn" };
            },
          },
    async signOut() {
      await auth.signOut();
    },
  };
}
