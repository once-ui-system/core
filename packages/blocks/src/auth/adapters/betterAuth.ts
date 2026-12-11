import { type AuthAdapter, AuthError, type AuthErrorCode, type AuthResult } from "../types.js";
import { type AuthAdapterRoutes, codeFrom, routesOf } from "./shared.js";

/**
 * The parts of a Better Auth client (`createAuthClient` from
 * `better-auth/react`, 1.x) the flow calls. Typed by shape, so blocks needs no
 * Better Auth dependency. The plugin groups are optional: `magicLink`,
 * `emailOTP` and `twoFactor` add `signIn.magicLink`, `signIn.emailOtp` +
 * `emailOtp` and `twoFactor` to the client, and the flow offers what is there.
 */
type BaError = { message?: string; code?: string; status?: number } | null;
type BaResult<T = unknown> = Promise<{ data: T | null; error: BaError }>;
export interface BetterAuthClient {
  signIn: {
    email(input: {
      email: string;
      password: string;
      callbackURL?: string;
    }): BaResult<{ twoFactorRedirect?: boolean } & Record<string, unknown>>;
    social?(input: { provider: string; callbackURL?: string; errorCallbackURL?: string }): BaResult;
    magicLink?(input: {
      email: string;
      name?: string;
      callbackURL?: string;
      newUserCallbackURL?: string;
      errorCallbackURL?: string;
    }): BaResult;
    emailOtp?(input: { email: string; otp: string; name?: string }): BaResult;
  };
  signUp: {
    email(input: {
      email: string;
      password: string;
      name: string;
      callbackURL?: string;
    }): BaResult<{ token?: string | null }>;
  };
  emailOtp?: {
    sendVerificationOtp(input: { email: string; type: "sign-in" }): BaResult;
  };
  requestPasswordReset?(input: { email: string; redirectTo?: string }): BaResult;
  resetPassword?(input: { newPassword: string; token?: string }): BaResult;
  sendVerificationEmail?(input: { email: string; callbackURL?: string }): BaResult;
  twoFactor?: {
    verifyTotp(input: { code: string; trustDevice?: boolean }): BaResult;
    verifyBackupCode?(input: { code: string; trustDevice?: boolean }): BaResult;
  };
  signOut(): BaResult | Promise<unknown>;
}

const RULES: [RegExp, AuthErrorCode][] = [
  [
    /INVALID_EMAIL_OR_PASSWORD|INVALID_PASSWORD|USER_NOT_FOUND|CREDENTIAL_ACCOUNT_NOT_FOUND/i,
    "invalid_credentials",
  ],
  [/EMAIL_NOT_VERIFIED/i, "email_not_verified"],
  [/USER_ALREADY_EXISTS/i, "user_exists"],
  [/PASSWORD_TOO_(SHORT|LONG)|WEAK_PASSWORD/i, "weak_password"],
  [/SIGN_?UP.*(DISABLED|NOT_ALLOWED)|NEW_USER_SIGNUP/i, "signup_closed"],
  [/OTP_EXPIRED|TOKEN_EXPIRED|EXPIRED/i, "expired_link"],
  [/INVALID_(OTP|CODE|TWO_FACTOR|BACKUP_CODE|TOKEN)|TOO_MANY_ATTEMPTS/i, "invalid_code"],
  [/RATE_LIMIT|TOO_MANY_REQUESTS/i, "rate_limited"],
  [/PROVIDER|SOCIAL|OAUTH/i, "provider_error"],
];

function check(error: BaError): void {
  if (!error) return;
  throw new AuthError(codeFrom(RULES, error.code, error.message, error.status), error.message);
}

export type BetterAuthOptions = AuthAdapterRoutes;

/**
 * An `AuthAdapter` on a Better Auth client. Links come back to `next`
 * directly (Better Auth verifies them on its own endpoint), a reset link to
 * the flow's reset view with `?token=`, and a password sign-in that answers
 * `twoFactorRedirect` opens the two-step screen.
 */
export function betterAuthAdapter(
  client: BetterAuthClient,
  options: BetterAuthOptions = {},
): AuthAdapter {
  const routes = routesOf(options);
  const toUrl = (next: string) => `${routes.origin()}${next}`;
  const errorUrl = () => `${routes.origin()}${routes.signIn}?error=expired_link`;
  const signedIn: AuthResult = { status: "signedIn" };

  const magicLink = client.signIn.magicLink;
  const emailOtp = client.emailOtp;
  const signInOtp = client.signIn.emailOtp;
  const social = client.signIn.social;
  const twoFactor = client.twoFactor;

  return {
    password: {
      async signIn({ email, password, next }) {
        const { data, error } = await client.signIn.email({
          email,
          password,
          callbackURL: toUrl(next),
        });
        check(error);
        return data?.twoFactorRedirect ? { status: "twoFactor" } : signedIn;
      },
      async signUp({ email, password, name, next }) {
        const { data, error } = await client.signUp.email({
          email,
          password,
          name: name || email.split("@")[0] || email,
          callbackURL: toUrl(next),
        });
        check(error);
        // With email verification required, there is no session until the link.
        return data?.token ? signedIn : { status: "verifyEmail", email };
      },
      requestReset: client.requestPasswordReset
        ? async ({ email }) => {
            const res = await client.requestPasswordReset?.({
              email,
              redirectTo: routes.resetView(),
            });
            check(res?.error ?? null);
          }
        : undefined,
      reset: client.resetPassword
        ? async ({ password, token }) => {
            if (!token) throw new AuthError("expired_link");
            const res = await client.resetPassword?.({ newPassword: password, token });
            check(res?.error ?? null);
            // Better Auth does not sign in on reset: back to the sign-in view.
            return { status: "passwordChanged" };
          }
        : undefined,
    },
    email:
      magicLink || (emailOtp && signInOtp)
        ? {
            async send({ email, name, next }) {
              if (magicLink) {
                const { error } = await magicLink({
                  email,
                  name,
                  callbackURL: toUrl(next),
                  newUserCallbackURL: toUrl(next),
                  errorCallbackURL: errorUrl(),
                });
                check(error);
              }
              // Better Auth sends links and codes from separate plugins: with
              // both installed, the code goes in a second email.
              if (emailOtp && signInOtp) {
                const { error } = await emailOtp.sendVerificationOtp({ email, type: "sign-in" });
                check(error);
              }
            },
            verifyCode:
              emailOtp && signInOtp
                ? async ({ email, code }) => {
                    const { error } = await signInOtp({ email, otp: code });
                    check(error);
                    return signedIn;
                  }
                : undefined,
          }
        : undefined,
    providers: social
      ? {
          async signIn({ provider, next }) {
            const { error } = await social({
              provider,
              callbackURL: toUrl(next),
              errorCallbackURL: `${routes.origin()}${routes.signIn}?error=provider_error`,
            });
            check(error);
          },
        }
      : undefined,
    resendVerification: client.sendVerificationEmail
      ? async ({ email, next }) => {
          const res = await client.sendVerificationEmail?.({
            email,
            callbackURL: toUrl(next),
          });
          check(res?.error ?? null);
        }
      : undefined,
    twoFactor: twoFactor
      ? {
          trustDevice: true,
          async verify({ code, trustDevice }) {
            const { error } = await twoFactor.verifyTotp({ code, trustDevice });
            check(error);
            return signedIn;
          },
          verifyBackupCode: twoFactor.verifyBackupCode
            ? async ({ code }) => {
                const res = await twoFactor.verifyBackupCode?.({ code });
                check(res?.error ?? null);
                return signedIn;
              }
            : undefined,
        }
      : undefined,
    async signOut() {
      await client.signOut();
    },
  };
}
