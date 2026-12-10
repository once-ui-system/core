import { type AuthAdapter, AuthError } from "./types.js";

export interface DemoAuthOptions {
  /** Milliseconds each call takes, so loading states can be seen. Default 400. */
  latency?: number;
  /** Ask for the two-step code after the password. Default `true`. */
  twoFactor?: boolean;
  /** New accounts must confirm their email first. Default `true`. */
  confirmEmail?: boolean;
}

/**
 * An adapter that keeps accounts in memory, for docs, tests and an app's demo
 * mode. `demo@example.com` / `password123` signs in; every emailed and
 * two-step code is `123456`; an address with `unverified` in it has not
 * confirmed its email; `limit@example.com` is rate limited.
 */
export function createDemoAuthAdapter(options: DemoAuthOptions = {}): AuthAdapter {
  const latency = options.latency ?? 400;
  const twoFactor = options.twoFactor ?? true;
  const confirmEmail = options.confirmEmail ?? true;
  const wait = () => new Promise((resolve) => setTimeout(resolve, latency));
  const accounts = new Map<string, string>([["demo@example.com", "password123"]]);
  const guard = (email: string) => {
    if (email === "limit@example.com")
      throw new AuthError("rate_limited", undefined, { retryAfter: 30 });
  };

  return {
    password: {
      async signIn({ email, password }) {
        await wait();
        guard(email);
        if (accounts.get(email) !== password) throw new AuthError("invalid_credentials");
        if (email.includes("unverified")) throw new AuthError("email_not_verified");
        return twoFactor ? { status: "twoFactor" } : { status: "signedIn" };
      },
      async signUp({ email, password }) {
        await wait();
        guard(email);
        if (accounts.has(email)) throw new AuthError("user_exists");
        accounts.set(email, password);
        return confirmEmail ? { status: "verifyEmail", email } : { status: "signedIn" };
      },
      async requestReset({ email }) {
        await wait();
        guard(email);
      },
      async reset() {
        await wait();
        return { status: "signedIn" };
      },
    },
    email: {
      async send({ email, createUser }) {
        await wait();
        guard(email);
        if (!createUser && !accounts.has(email)) return;
      },
      async verifyCode({ code }) {
        await wait();
        if (code !== "123456") throw new AuthError("invalid_code");
        return { status: "signedIn" };
      },
    },
    providers: {
      async signIn() {
        await wait();
      },
    },
    async resendVerification() {
      await wait();
    },
    twoFactor: {
      trustDevice: true,
      async verify({ code }) {
        await wait();
        if (code !== "123456") throw new AuthError("invalid_code");
        return { status: "signedIn" };
      },
      async verifyBackupCode({ code }) {
        await wait();
        if (code.replace(/\W/g, "") !== "ABCD1234") throw new AuthError("invalid_code");
        return { status: "signedIn" };
      },
    },
    async signOut() {
      await wait();
    },
  };
}
