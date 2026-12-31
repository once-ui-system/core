import { LayoutProvider, ToastProvider } from "@once-ui-system/core";
import { render as rtlRender, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type React from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type AuthAdapter,
  AuthError,
  AuthFlow,
  type AuthManifest,
  authHref,
  authLabelsHu,
  authViewFrom,
  betterAuthAdapter,
  checkAppManifest,
  createDemoAuthAdapter,
  resolveAuthSpec,
  safeAuthNext,
  supabaseAuthAdapter,
} from "../index.js";
import { expectNoAxeViolations } from "../test/axe.js";

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>
    <ToastProvider>{children}</ToastProvider>
  </LayoutProvider>
);
const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: Wrapper });

const manifest = (auth: AuthManifest["auth"] = {}): AuthManifest => ({
  app: { name: "Halden", home: "/home" },
  auth: { legal: { terms: "/terms", privacy: "/privacy" }, ...auth },
});

const fill = async (label: string, value: string) => {
  const field = screen.getByLabelText(new RegExp(`^${label}`));
  await userEvent.clear(field);
  await userEvent.type(field, value);
};

afterEach(() => window.history.replaceState(null, "", "/"));

describe("AuthFlow", () => {
  it("draws the app's wordmark in place of its set name", () => {
    const m = manifest();
    m.app = { ...m.app, logo: "/icon.svg", wordmark: { light: "/w-l.svg", dark: "/w-d.svg" } };
    const { container } = render(<AuthFlow manifest={m} adapter={createDemoAuthAdapter()} />);
    const brand = screen.getByRole("link", { name: "Halden" });
    expect(brand.textContent).toBe("");
    expect([...brand.querySelectorAll("img")].map((img) => img.getAttribute("src"))).toEqual([
      "/icon.svg",
      "/w-l.svg",
      "/w-d.svg",
    ]);
    expect(container).not.toBeEmptyDOMElement();
  });

  it("checks the wordmark in app.json", () => {
    const errors = (wordmark: unknown) =>
      checkAppManifest({
        version: 1,
        app: { name: "Halden", home: "/home", wordmark },
        nav: [],
      }).errors.map((e) => e.path);
    expect(errors("/w.svg")).not.toContain("app.wordmark");
    expect(errors({ light: "/l.svg", dark: "/d.svg" })).not.toContain("app.wordmark");
    expect(errors({ light: "/l.svg" })).toContain("app.wordmark");
  });

  it("signs in with a password, asks for the two-step code, then goes to next", async () => {
    const onSignedIn = vi.fn();
    window.history.replaceState(null, "", "/auth?next=/projects");
    render(
      <AuthFlow
        manifest={manifest()}
        adapter={createDemoAuthAdapter({ latency: 0 })}
        onSignedIn={onSignedIn}
      />,
    );
    expect(screen.getByRole("heading", { name: "Sign in to Halden" })).toBeInTheDocument();
    await fill("Email", "demo@example.com");
    await fill("Password", "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(
      await screen.findByRole("heading", { name: "Two-step verification" }),
    ).toBeInTheDocument();
    expect(window.location.search).toContain("view=two-factor");
    await userEvent.keyboard("123456");
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledWith("/projects"));
  });

  // A browser's Enter presses the form's first submit button, and a button without a type is one:
  // "Forgot password?" sat above "Sign in" and took it. jsdom does not do this, so count them.
  it("has one submit button per form, so Enter in a field presses it", () => {
    let forms = 0;
    for (const view of ["sign-in", "sign-up", "forgot", "reset", "magic-link", "two-factor"]) {
      window.history.replaceState(null, "", `/auth?view=${view}&token=t`);
      const { container, unmount } = render(
        <AuthFlow manifest={manifest()} adapter={createDemoAuthAdapter({ latency: 0 })} />,
      );
      for (const form of container.querySelectorAll("form")) {
        forms++;
        expect(form.method, view).toBe("post");
        expect(form.querySelectorAll("button:not([type=button])").length, view).toBe(1);
      }
      unmount();
    }
    expect(forms).toBeGreaterThan(3);
  });

  it("never follows a next that leaves the site", async () => {
    const onSignedIn = vi.fn();
    window.history.replaceState(null, "", "/auth?next=//evil.example");
    render(
      <AuthFlow
        manifest={manifest({ twoFactor: false })}
        adapter={createDemoAuthAdapter({ latency: 0, twoFactor: false })}
        onSignedIn={onSignedIn}
      />,
    );
    await fill("Email", "demo@example.com");
    await fill("Password", "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledWith("/home"));
  });

  it("shows a wrong password in words, and checks the fields first", async () => {
    render(<AuthFlow manifest={manifest()} adapter={createDemoAuthAdapter({ latency: 0 })} />);
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Enter your email address.")).toBeInTheDocument();
    await fill("Email", "demo@example.com");
    await fill("Password", "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("That email and password don't match.")).toBeInTheDocument();
  });

  it("offers to resend the confirmation to an unconfirmed account", async () => {
    const resendVerification = vi.fn(async () => {});
    const adapter: AuthAdapter = {
      password: {
        signIn: async () => {
          throw new AuthError("email_not_verified");
        },
      },
      resendVerification,
    };
    render(<AuthFlow manifest={manifest()} adapter={adapter} />);
    await fill("Email", "new@example.com");
    await fill("Password", "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await userEvent.click(
      await screen.findByRole("button", { name: "Send the confirmation email again" }),
    );
    expect(resendVerification).toHaveBeenCalledWith(
      expect.objectContaining({ email: "new@example.com" }),
    );
    expect(await screen.findByText("Confirmation email sent.")).toBeInTheDocument();
  });

  it("hands the mascot a pose: listening at the email, asleep at the password", async () => {
    render(
      <AuthFlow
        manifest={manifest()}
        adapter={createDemoAuthAdapter({ latency: 0 })}
        mascot={(pose) => <span data-testid="mascot">{pose.state}</span>}
      />,
    );
    expect(screen.getByTestId("mascot")).toHaveTextContent("idle");
    await userEvent.click(screen.getByLabelText(/^Email/));
    expect(screen.getByTestId("mascot")).toHaveTextContent("listening");
    await userEvent.click(screen.getByLabelText(/^Password/));
    expect(screen.getByTestId("mascot")).toHaveTextContent("sleeping");
  });

  it("signs up, then waits for the confirmation with a resend countdown", async () => {
    render(<AuthFlow manifest={manifest()} adapter={createDemoAuthAdapter({ latency: 0 })} />);
    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
    await fill("Email", "mira@halden.example");
    await fill("Password", "short");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Use at least 8 characters.")).toBeInTheDocument();
    await fill("Password", "long enough");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(
      await screen.findByText("We sent a confirmation link to mira@halden.example."),
    ).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /Send again in \d+s/ })).toBeDisabled();
  });

  it("asks for consent with a checkbox when the app says so", async () => {
    const signUp = vi.fn(async () => ({ status: "signedIn" as const }));
    render(
      <AuthFlow
        manifest={manifest({ signUp: { consent: "checkbox" } })}
        adapter={{ password: { signIn: vi.fn(), signUp } }}
        view="sign-up"
        onSignedIn={() => {}}
      />,
    );
    await fill("Email", "mira@halden.example");
    await fill("Password", "long enough");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Tick the box to continue.")).toBeInTheDocument();
    expect(signUp).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(signUp).toHaveBeenCalled());
  });

  it("hides sign-up while it is closed", () => {
    render(
      <AuthFlow
        manifest={manifest({ signUp: false })}
        adapter={createDemoAuthAdapter({ latency: 0 })}
        view="sign-up"
      />,
    );
    expect(screen.getByRole("heading", { name: "Sign in to Halden" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign up" })).toBeNull();
    // A sign-up link on a closed flow says so, and still names a way in.
    expect(screen.getAllByText(/Sign-up is by invitation for now\./).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ask your team for an invitation\./).length).toBeGreaterThan(0);
  });

  it("points to the access page while sign-up is closed", () => {
    render(
      <AuthFlow
        manifest={manifest({ signUp: false, access: { href: "/request-access" } })}
        adapter={createDemoAuthAdapter({ latency: 0 })}
      />,
    );
    expect(screen.getByRole("link", { name: "Request access" })).toHaveAttribute(
      "href",
      "/request-access",
    );
  });

  it("opens sign-up from ?signup and ?view=signup", async () => {
    for (const search of ["?signup", "?view=signup"]) {
      window.history.replaceState(null, "", `/auth${search}`);
      const { unmount } = render(
        <AuthFlow manifest={manifest()} adapter={createDemoAuthAdapter({ latency: 0 })} />,
      );
      expect(
        await screen.findByRole("heading", { name: "Create your account" }),
      ).toBeInTheDocument();
      unmount();
    }
  });

  it("reads the view a link asks for, in every spelling", () => {
    const view = (query: string) => authViewFrom(new URLSearchParams(query));
    for (const query of [
      "view=sign-up",
      "view=register",
      "signup",
      "signup=1",
      "signup=owner",
      "state=signup",
      "mode=signup",
    ])
      expect(view(query)).toBe("sign-up");
    expect(view("state=forgot-password")).toBe("forgot");
    expect(view("view=sign-in&signup")).toBe("sign-in");
    expect(view("state=9f3c&next=/app")).toBeNull();
    expect(view("view=toString")).toBeNull();
    // What a Next.js page gets: a bare `?signup` is an empty string.
    expect(authViewFrom({ signup: "" })).toBe("sign-up");
    expect(authViewFrom({ view: ["sign-up", "sign-in"] })).toBe("sign-up");
    expect(authViewFrom({ next: "/app" })).toBeNull();
  });

  it("draws sign-up on the server when the page says so", () => {
    const html = renderToString(
      <Wrapper>
        <AuthFlow
          manifest={manifest({ plans: { pro: { name: "Pro" } } })}
          adapter={createDemoAuthAdapter()}
          search={{ signup: "", plan: "pro" }}
        />
      </Wrapper>,
    );
    expect(html).toContain("Create your account");
    expect(html).toContain("You picked Pro.");
    expect(html).not.toContain("Sign in to Halden");
  });

  const plans = {
    pro: { name: "Pro", price: "$128 a year", next: "/pricing?checkout=pro" },
    free: { name: "Free" },
  };

  it("names the plan a visitor picked, keeps it, and goes on to its checkout", async () => {
    const onSignedIn = vi.fn();
    window.history.replaceState(null, "", authHref({}, "sign-up", undefined, "pro"));
    render(
      <AuthFlow
        manifest={manifest({ plans, twoFactor: false })}
        adapter={createDemoAuthAdapter({ latency: 0, twoFactor: false })}
        onSignedIn={onSignedIn}
      />,
    );
    const line = "You picked Pro, $128 a year. Checkout comes next.";
    expect(await screen.findByText(line)).toBeInTheDocument();
    // Someone with an account keeps the plan while they switch forms.
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByText(line)).toBeInTheDocument();
    expect(window.location.search).toContain("plan=pro");
    await fill("Email", "demo@example.com");
    await fill("Password", "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledWith("/pricing?checkout=pro"));
  });

  it("says no more about a plan than the app declared", async () => {
    for (const [query, text] of [
      ["?signup&plan=free", "You picked Free."],
      ["?signup&plan=constructor", null],
      ["?signup&plan=Gold", null],
    ] as const) {
      window.history.replaceState(null, "", `/auth${query}`);
      const { unmount } = render(
        <AuthFlow manifest={manifest({ plans })} adapter={createDemoAuthAdapter()} />,
      );
      await screen.findByRole("heading", { name: "Create your account" });
      if (text) expect(screen.getByText(text)).toBeInTheDocument();
      else expect(screen.queryByText(/You picked/)).toBeNull();
      unmount();
    }
  });

  it("checks the plans in app.json", () => {
    const errors = (value: unknown) =>
      checkAppManifest({
        version: 1,
        app: { name: "Halden", home: "/home" },
        auth: { signIn: "/auth", plans: value },
        nav: [],
      })
        .errors.map((e) => e.path)
        .filter((path) => path.startsWith("auth.plans"));
    expect(errors(plans)).toEqual([]);
    expect(errors({ pro: { price: "$1" } })).toContain("auth.plans.pro.name");
    expect(errors({ pro: { name: "Pro", price: 128 } })).toContain("auth.plans.pro.price");
    expect(errors({ pro: { name: "Pro", next: "pricing" } })).toContain("auth.plans.pro.next");
    expect(errors({ pro: { name: "Pro", next: "https://pay.example" } })).toContain(
      "auth.plans.pro.next",
    );
  });

  it("builds CTA links to a view", () => {
    expect(authHref({}, "sign-up")).toBe("/auth?view=sign-up");
    expect(authHref({ signIn: "/login" }, "sign-up", "/app")).toBe(
      "/login?view=sign-up&next=%2Fapp",
    );
    expect(authHref({ signIn: "/login" })).toBe("/login");
    expect(authHref({}, "sign-up", "/app", "pro")).toBe("/auth?view=sign-up&plan=pro&next=%2Fapp");
  });

  it("sends a link with a code, and signs in with the code", async () => {
    const onSignedIn = vi.fn();
    render(
      <AuthFlow
        manifest={manifest({ methods: ["magicLink", "emailCode", "password"] })}
        adapter={createDemoAuthAdapter({ latency: 0 })}
        onSignedIn={onSignedIn}
      />,
    );
    // The first method is the default tab: no password field, a link to send.
    expect(screen.queryByLabelText(/^Password/)).toBeNull();
    await fill("Email", "demo@example.com");
    await userEvent.click(screen.getByText("Email me a sign-in link"));
    expect(
      await screen.findByText("We sent a sign-in link to demo@example.com."),
    ).toBeInTheDocument();
    await userEvent.keyboard("111111");
    expect(
      await screen.findByText("That code didn't match. Try the newest one."),
    ).toBeInTheDocument();
  });

  it("resets a password through the forgot view", async () => {
    const requestReset = vi.fn(async () => {});
    render(
      <AuthFlow manifest={manifest()} adapter={{ password: { signIn: vi.fn(), requestReset } }} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    await fill("Email", "demo@example.com");
    await userEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(requestReset).toHaveBeenCalledWith({ email: "demo@example.com" });
    expect(await screen.findByText(/a reset link is on its way/)).toBeInTheDocument();
  });

  it("shows provider buttons and a callback's error", () => {
    window.history.replaceState(null, "", "/auth?error=expired_link");
    render(
      <AuthFlow
        manifest={manifest({ providers: ["google", "github"] })}
        adapter={createDemoAuthAdapter({ latency: 0 })}
      />,
    );
    expect(screen.getByText("Continue with Google")).toBeInTheDocument();
    expect(screen.getByText("Continue with GitHub")).toBeInTheDocument();
    expect(screen.getByText("That link has expired. Request a new one.")).toBeInTheDocument();
  });

  it("speaks Hungarian with the Hungarian labels", () => {
    render(
      <AuthFlow
        manifest={manifest()}
        adapter={createDemoAuthAdapter({ latency: 0 })}
        labels={authLabelsHu}
      />,
    );
    expect(screen.getByRole("heading", { name: "Belépés: Halden" })).toBeInTheDocument();
  });

  it.each(["centered", "split", "fullBleed"] as const)(
    "has no axe violations (%s)",
    async (layout) => {
      const { container } = render(
        <AuthFlow
          manifest={manifest({ layout, providers: ["google"], methods: ["password", "magicLink"] })}
          adapter={createDemoAuthAdapter({ latency: 0 })}
        />,
      );
      await expectNoAxeViolations(container);
    },
  );
});

describe("auth spec", () => {
  it("fills in defaults, with after from app.home", () => {
    const spec = resolveAuthSpec({}, "/dashboard");
    expect(spec).toMatchObject({
      after: "/dashboard",
      methods: ["password"],
      layout: "centered",
      minPasswordLength: 8,
    });
  });

  it("keeps next on the site", () => {
    expect(safeAuthNext("/a?b=1", "/")).toBe("/a?b=1");
    for (const bad of ["//evil.example", "https://evil.example", "/\\evil", "javascript:alert(1)"])
      expect(safeAuthNext(bad, "/home")).toBe("/home");
  });

  it("is checked in app.json", () => {
    const result = checkAppManifest(
      {
        version: 1,
        app: { name: "X", home: "/" },
        auth: {
          signIn: "/auth",
          protect: ["/app/**"],
          methods: ["password", "sms"],
          layout: "sideways",
          legal: { terms: "terms" },
        },
        nav: { rail: "full", sections: [{ id: "a", items: [] }] },
      },
      {},
    );
    const paths = result.errors.map((e) => e.path);
    expect(paths).toContain("auth.methods[1]");
    expect(paths).toContain("auth.layout");
    expect(paths).toContain("auth.legal.terms");
  });

  it("warns when sign-up is closed with no way in", () => {
    const base = {
      version: 1,
      app: { name: "X", home: "/" },
      nav: { rail: "full", sections: [{ id: "a", items: [] }] },
    };
    const closed = checkAppManifest({ ...base, auth: { signIn: "/auth", signUp: false } }, {});
    expect(closed.warnings.map((w) => w.path)).toContain("auth.access");
    const open = checkAppManifest(
      { ...base, auth: { signIn: "/auth", signUp: false, access: { href: "/waitlist" } } },
      {},
    );
    expect(open.warnings.map((w) => w.path)).not.toContain("auth.access");
  });
});

describe("provider adapters", () => {
  it("Supabase: maps errors and asks for the second step when the account has one", async () => {
    const auth = {
      signInWithPassword: vi.fn(async ({ password }: { password: string }) =>
        password === "ok"
          ? { data: {}, error: null }
          : {
              data: {},
              error: {
                message: "Invalid login credentials",
                code: "invalid_credentials",
                status: 400,
              },
            },
      ),
      mfa: {
        getAuthenticatorAssuranceLevel: vi.fn(async () => ({
          data: { currentLevel: "aal1", nextLevel: "aal2" },
          error: null,
        })),
      },
    };
    const adapter = supabaseAuthAdapter({ auth } as never, { origin: "https://app.example" });
    await expect(
      adapter.password?.signIn({ email: "a@b.c", password: "no", next: "/" }),
    ).rejects.toMatchObject({ code: "invalid_credentials" });
    await expect(
      adapter.password?.signIn({ email: "a@b.c", password: "ok", next: "/" }),
    ).resolves.toEqual({ status: "twoFactor" });
  });

  it("Supabase: links come back through the callback to next", async () => {
    const signInWithOtp = vi.fn(async () => ({ data: {}, error: null }));
    const adapter = supabaseAuthAdapter({ auth: { signInWithOtp } } as never, {
      origin: "https://app.example",
    });
    await adapter.email?.send({ email: "a@b.c", createUser: false, next: "/x?y=1" });
    expect(signInWithOtp).toHaveBeenCalledWith({
      email: "a@b.c",
      options: {
        emailRedirectTo: "https://app.example/auth/callback?next=%2Fx%3Fy%3D1",
        shouldCreateUser: false,
        data: undefined,
      },
    });
  });

  it("Better Auth: offers only the plugins the client has, and maps its codes", async () => {
    const client = {
      signIn: {
        email: vi.fn(async () => ({ data: { twoFactorRedirect: true }, error: null })),
      },
      signUp: {
        email: vi.fn(async () => ({
          data: null,
          error: { code: "USER_ALREADY_EXISTS", message: "User already exists", status: 422 },
        })),
      },
      signOut: vi.fn(async () => ({ data: null, error: null })),
    };
    const adapter = betterAuthAdapter(client, { origin: "https://app.example" });
    expect(adapter.email).toBeUndefined();
    expect(adapter.providers).toBeUndefined();
    expect(adapter.twoFactor).toBeUndefined();
    await expect(
      adapter.password?.signIn({ email: "a@b.c", password: "x", next: "/" }),
    ).resolves.toEqual({ status: "twoFactor" });
    await expect(
      adapter.password?.signUp?.({ email: "a@b.c", password: "x", next: "/" }),
    ).rejects.toMatchObject({ code: "user_exists" });
  });

  it("Better Auth: a reset needs the link's token and ends signed out", async () => {
    const resetPassword = vi.fn(async () => ({ data: {}, error: null }));
    const adapter = betterAuthAdapter({
      signIn: { email: vi.fn() },
      signUp: { email: vi.fn() },
      signOut: vi.fn(),
      resetPassword,
    } as never);
    await expect(
      adapter.password?.reset?.({ password: "new password", token: null, next: "/" }),
    ).rejects.toMatchObject({ code: "expired_link" });
    await expect(
      adapter.password?.reset?.({ password: "new password", token: "t", next: "/" }),
    ).resolves.toEqual({ status: "passwordChanged" });
  });
});
