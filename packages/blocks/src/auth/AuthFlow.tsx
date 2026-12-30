"use client";

import {
  Button,
  Checkbox,
  Column,
  Feedback,
  Form,
  Grid,
  Heading,
  type IconName,
  IconProvider,
  Input,
  Line,
  Logo,
  Mascot,
  type MascotProps,
  OTPInput,
  Row,
  SegmentedControl,
  SmartLink,
  SubmitButton,
  Text,
  useForm,
  useIcons,
} from "@once-ui-system/core";
import {
  createContext,
  type FocusEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppIdentity } from "../app/manifest.js";
import { identityLogo } from "../internal/identityLogo.js";
import { mergeLabels } from "../internal/labels.js";
import { type AuthLabels, defaultAuthLabels } from "./labels.js";
import { providerMarks } from "./providerMarks.js";
import {
  type AuthAdapter,
  AuthError,
  type AuthErrorCode,
  type AuthPlan,
  type AuthResult,
  type AuthSearch,
  type AuthSpec,
  type AuthView,
  authPlanFrom,
  authViewFrom,
  parseAuthView,
  type ResolvedAuthSpec,
  resolveAuthSpec,
  safeAuthNext,
} from "./types.js";

/** A partial `AuthLabels`: any group or string left out keeps its default. */
export type AuthLabelsInput = {
  [K in keyof AuthLabels]?: AuthLabels[K] extends (...args: never[]) => unknown
    ? AuthLabels[K]
    : AuthLabels[K] extends object
      ? Partial<AuthLabels[K]>
      : AuthLabels[K];
};

/** The parts of an app.json the flow reads: an `AppManifest` fits as is. */
export interface AuthManifest {
  app: AppIdentity;
  auth?: AuthSpec;
}

export interface AuthFlowProps {
  manifest: AuthManifest;
  adapter: AuthAdapter;
  /** The view to show. Left out, the flow follows `?view=` and keeps it in the URL. */
  view?: AuthView;
  /**
   * The page's query for the first draw: `await searchParams` in Next.js. With it the server
   * draws the form and the plan the link asks for; without it they appear once the page has
   * loaded. The URL decides after that.
   */
  search?: AuthSearch;
  onViewChange?: (view: AuthView) => void;
  /** Where to go after signing in. Left out: `?next=`, then the picked plan's, then `auth.after`, then `app.home`. */
  next?: string;
  /** Called once the person is signed in. Default: a full page load of `next`, so the server sees the new session cookie. */
  onSignedIn?: (next: string) => void;
  /** An error code to show on arrival (`expired_link` from a callback). Left out: `?error=`. */
  error?: AuthErrorCode | null;
  labels?: AuthLabelsInput;
  /** The plans `?plan=` can name, for prices that are translated or read live. Left out: `auth.plans`. */
  plans?: Record<string, AuthPlan>;
  /** The image side of `layout: "split"`. Left out, a brand panel with the logo. */
  aside?: ReactNode;
  /** Behind the form (an effect, a mesh), on `centered` and `fullBleed`. */
  backdrop?: ReactNode;
  /** Above the form on every view: a "Private beta" tag, an invitation. */
  notice?: ReactNode;
  /** More fields on the sign-up view (an account type, a referral code). */
  signUpExtra?: ReactNode;
  /** Under the legal links: a language switcher. */
  footer?: ReactNode;
  /** Icon per provider id. Left out, a provider's id is its icon name when the app registered one. */
  providerIcons?: Record<string, IconName>;
  /**
   * A mascot that watches the form: it follows the email, shuts its eyes while
   * the password is typed and looks glum at an error. `true` draws core's
   * `Mascot`; a function draws the app's own with the pose it is given.
   */
  mascot?: boolean | ((pose: AuthMascotPose) => ReactNode);
  /** Seconds before an email can be sent again. Default 60. */
  resendAfter?: number;
  /** Digits in an emailed or authenticator code. Default 6. */
  codeLength?: number;
}

/** What the mascot is doing: spread it on a core `Mascot` or the app's own. */
export type AuthMascotPose = Required<Pick<MascotProps, "state" | "mood" | "lookAt">>;

type Focused = "email" | "password" | "other" | null;

function focusedOf(target: EventTarget | null): Focused {
  if (!(target instanceof HTMLInputElement)) return null;
  if (target.type === "password") return "password";
  if (target.type === "email") return "email";
  return "other";
}

type FieldState = { controlId: string; error?: string };

/** How the inputs sit: on their own (default) or fused into one group (`auth.fields`). */
const FieldStyle = createContext<"separate" | "fused">("separate");
/** True when the inputs are fused into one group. */
function useFused() {
  return useContext(FieldStyle) === "fused";
}

/**
 * An input's error state. Fused: the error state, pointing at the message
 * under the group. Separate: the input's own message, under it.
 */
function invalid(field: FieldState, fused: boolean) {
  if (!fused) return { errorMessage: field.error };
  return field.error
    ? { error: true, "aria-invalid": true as const, "aria-describedby": `${field.controlId}-error` }
    : {};
}

/** The messages of a fused group, under it, each named by its input. */
function GroupErrors({ fields, fused }: { fields: FieldState[]; fused: boolean }) {
  const shown = fields.filter((f) => f.error);
  if (!fused || shown.length === 0) return null;
  return (
    <Column fillWidth gap="4" paddingX="4">
      {shown.map((f) => (
        <Text
          key={f.controlId}
          id={`${f.controlId}-error`}
          textVariant="body-default-s"
          onBackground="danger-weak"
        >
          {f.error}
        </Text>
      ))}
    </Column>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Sent = { email: string; kind: "link" | "code" | "reset" | "confirm"; name?: string };

interface Shown {
  code: AuthErrorCode;
  retryAfter?: number;
}

/** An adapter call the screen relied on is not there: report it rather than crash. */
function missing(): never {
  throw new AuthError("unknown", "The adapter has no method for this step.");
}

function toShown(error: unknown): Shown {
  if (error instanceof AuthError) return { code: error.code, retryAfter: error.retryAfter };
  if (error instanceof TypeError) return { code: "network" };
  return { code: "unknown" };
}

function useCountdown(from = 0) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return [left, setLeft] as const;
}

function readParams(): URLSearchParams | null {
  return typeof window === "undefined" ? null : new URLSearchParams(window.location.search);
}

/**
 * The whole sign-in flow of an app, drawn from the `auth` section of its
 * app.json: sign in by password, link or emailed code, social providers,
 * sign-up with consent, forgot and reset password, email confirmation and the
 * two-step code. Every call goes through `adapter`, so the same screens work
 * on Supabase, Better Auth or anything else, and every edge case (unconfirmed
 * email, rate limits, expired links, an unsafe `next`) is handled here once.
 */
export function AuthFlow({
  manifest,
  adapter,
  view: viewProp,
  search,
  onViewChange,
  next: nextProp,
  onSignedIn,
  error: errorProp,
  labels: labelsInput,
  plans,
  aside,
  backdrop,
  notice,
  signUpExtra,
  footer,
  providerIcons,
  mascot,
  resendAfter = 60,
  codeLength = 6,
}: AuthFlowProps) {
  const [focused, setFocused] = useState<Focused>(null);
  const labels = useMemo(() => mergeLabels(defaultAuthLabels, labelsInput), [labelsInput]);
  const spec = useMemo(
    () => resolveAuthSpec(manifest.auth, manifest.app.home),
    [manifest.auth, manifest.app.home],
  );

  const [ownView, setOwnView] = useState<AuthView>(() => {
    const first = search && authViewFrom(search);
    return first && first !== "check-email" ? first : "sign-in";
  });
  const [urlNext, setUrlNext] = useState<string | null>(null);
  const [query, setQuery] = useState<AuthSearch>(search ?? {});
  const [token, setToken] = useState<string | null>(null);
  const [arrival, setArrival] = useState<Shown | null>(errorProp ? { code: errorProp } : null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [saved, setSaved] = useState(false);

  // The URL is read after the first paint, so server and client render alike.
  useEffect(() => {
    const params = readParams();
    if (!params) return;
    const fromUrl = authViewFrom(params);
    // `check-email` needs the address it was sent to: on a fresh load it falls back.
    if (fromUrl && fromUrl !== "check-email") setOwnView(fromUrl);
    setUrlNext(params.get("next"));
    setQuery(params);
    setToken(params.get("token"));
    const code = params.get("error");
    if (code && errorProp === undefined)
      setArrival({ code: toShown(new AuthError(code as AuthErrorCode)).code });
  }, [errorProp]);

  const view = viewProp ?? ownView;
  const plan = authPlanFrom(query, plans ?? spec.plans);
  const next = safeAuthNext(nextProp ?? urlNext, safeAuthNext(plan?.next, spec.after));

  const go = useCallback(
    (to: AuthView) => {
      setArrival(null);
      setSaved(false);
      if (viewProp === undefined) {
        setOwnView(to);
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          if (to === "sign-in") url.searchParams.delete("view");
          else url.searchParams.set("view", to);
          url.searchParams.delete("signup");
          // An older link's `?state=signup` would win over the view on a reload.
          for (const key of ["state", "mode"])
            if (parseAuthView(url.searchParams.get(key))) url.searchParams.delete(key);
          url.searchParams.delete("error");
          window.history.replaceState(window.history.state, "", url);
        }
      }
      onViewChange?.(to);
    },
    [viewProp, onViewChange],
  );

  const finish = useCallback(
    (result: AuthResult, email?: string) => {
      if (result.status === "signedIn") {
        if (onSignedIn) onSignedIn(next);
        else if (typeof window !== "undefined") window.location.assign(next);
      } else if (result.status === "twoFactor") {
        go("two-factor");
      } else if (result.status === "passwordChanged") {
        go("sign-in");
        setSaved(true);
      } else {
        setSent({ email: result.email || email || "", kind: "confirm" });
        go("check-email");
      }
    },
    [go, next, onSignedIn],
  );

  const ctx: ViewContext = {
    adapter,
    spec,
    labels,
    next,
    finish,
    go,
    providerIcons,
    codeLength,
    resendAfter,
  };

  // Views the adapter can't serve fall back to signing in.
  let shown: AuthView = view;
  // A sign-up link on a closed flow says so and points the way, instead of a bare sign-in.
  const closedSignUp = shown === "sign-up" && spec.signUp === false;
  if (closedSignUp) shown = "sign-in";
  if (shown === "forgot" && !adapter.password?.requestReset) shown = "sign-in";
  if (shown === "reset" && !adapter.password?.reset) shown = "sign-in";
  if (shown === "two-factor" && !adapter.twoFactor) shown = "sign-in";
  if (shown === "check-email" && !sent) shown = "sign-in";

  const title = {
    "sign-in": labels.titles.signIn(manifest.app.name),
    "sign-up": labels.titles.signUp,
    forgot: labels.titles.forgot,
    reset: labels.titles.reset,
    "check-email": labels.titles.checkEmail,
    "two-factor": labels.titles.twoFactor,
  }[shown];

  const split = spec.layout === "split";
  // Beside the form the mascot looks left at it; above the form it looks down.
  const toForm = split ? { x: -0.8, y: 0.2 } : { x: 0, y: 0.7 };
  const pose: AuthMascotPose =
    shown === "check-email"
      ? { state: "idle", mood: "happy", lookAt: "center" }
      : arrival
        ? { state: "idle", mood: "sad", lookAt: "center" }
        : focused === "password"
          ? { state: "sleeping", mood: "neutral", lookAt: "center" }
          : focused
            ? { state: "listening", mood: "happy", lookAt: toForm }
            : { state: "idle", mood: "neutral", lookAt: "pointer" };
  const drawMascot = (size: number) =>
    !mascot ? null : mascot === true ? (
      <Mascot size={size} {...pose} aria-label={manifest.app.name} />
    ) : (
      mascot(pose)
    );
  // The mark with the name beside it: a lone icon on the form loses the brand.
  const logo = <Logo {...identityLogo(manifest.app)} tone="brand" href={manifest.app.home} />;
  const onFocusCapture = (event: FocusEvent) => setFocused(focusedOf(event.target));
  const onBlurCapture = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null);
  };

  const body = (
    <Column fillWidth gap="32" onFocusCapture={onFocusCapture} onBlurCapture={onBlurCapture}>
      <Column fillWidth gap="20" horizontal={split ? "start" : "center"}>
        {split
          ? mascot && (
              <Row hide s={{ hide: false }}>
                {drawMascot(88)}
              </Row>
            )
          : mascot
            ? drawMascot(88)
            : logo}
        <Heading
          as="h1"
          textVariant="display-strong-xs"
          align={split ? "left" : "center"}
          wrap="balance"
        >
          {title}
        </Heading>
        {plan && !closedSignUp && (shown === "sign-in" || shown === "sign-up") && (
          <Text
            align={split ? "left" : "center"}
            textVariant="body-default-m"
            onBackground="neutral-weak"
            wrap="balance"
          >
            {labels.plan({ ...plan, checkout: Boolean(plan.price && plan.next) })}
          </Text>
        )}
      </Column>
      {notice}
      {closedSignUp && !arrival && (
        <Feedback
          tone="info"
          description={
            spec.access ? labels.signUpClosed : `${labels.signUpClosed} ${labels.askForInvite}`
          }
        />
      )}
      {arrival && <ErrorNote shown={arrival} labels={labels} />}
      {saved && shown === "sign-in" && (
        <Feedback tone="success" description={labels.passwordSaved} />
      )}
      {shown === "sign-in" && <SignInView ctx={ctx} onSent={setSent} />}
      {shown === "sign-up" && <SignUpView ctx={ctx} onSent={setSent} extra={signUpExtra} />}
      {shown === "forgot" && <ForgotView ctx={ctx} onSent={setSent} />}
      {shown === "reset" && <ResetView ctx={ctx} token={token} />}
      {shown === "check-email" && sent && <CheckEmailView ctx={ctx} sent={sent} />}
      {shown === "two-factor" && adapter.twoFactor && (
        <TwoFactorView ctx={ctx} twoFactor={adapter.twoFactor} />
      )}
      <FlowFooter ctx={ctx} view={shown} footer={footer} />
    </Column>
  );

  return (
    <FieldStyle.Provider value={spec.fields}>
      <AuthFrame
        layout={spec.layout}
        aside={aside ?? (mascot ? drawMascot(240) : undefined)}
        backdrop={backdrop}
        manifest={manifest}
        logo={logo}
      >
        {body}
      </AuthFrame>
    </FieldStyle.Provider>
  );
}

interface ViewContext {
  adapter: AuthAdapter;
  spec: ResolvedAuthSpec;
  labels: AuthLabels;
  next: string;
  finish: (result: AuthResult, email?: string) => void;
  go: (view: AuthView) => void;
  providerIcons?: Record<string, IconName>;
  codeLength: number;
  resendAfter: number;
}

/** The form's column: Aveiro's and Tavilio's measure. */
const MEASURE = "24rem";

/** The page around the form: a card, a split with an image side, or the bare page. */
function AuthFrame({
  layout,
  aside,
  backdrop,
  manifest,
  logo,
  children,
}: {
  layout: ResolvedAuthSpec["layout"];
  aside?: ReactNode;
  backdrop?: ReactNode;
  manifest: AuthManifest;
  logo: ReactNode;
  children: ReactNode;
}) {
  if (layout === "split") {
    return (
      <Grid as="main" fillWidth columns="2" minHeight="100dvh" s={{ columns: 1 }}>
        <Column fillWidth padding="40" gap="40" horizontal="center" s={{ padding: "24" }}>
          {/* The logo stands on the form's left edge, over the heading. */}
          <Row maxWidth={MEASURE}>{logo}</Row>
          <Column fillWidth flex={1} center paddingBottom="80" s={{ paddingBottom: "24" }}>
            <Column maxWidth={MEASURE}>{children}</Column>
          </Column>
        </Column>
        <Column fillWidth padding="8" s={{ hide: true }}>
          <Column
            fillWidth
            flex={1}
            center
            radius="xl"
            overflow="hidden"
            // An app's own picture sits on its surface; the default brand panel is tinted.
            background={aside ? "surface" : "brand-alpha-medium"}
            border={aside ? "neutral-alpha-weak" : "brand-alpha-weak"}
          >
            {/* Left out, the brand panel: the mark and the name, large. */}
            {aside ?? <Logo {...identityLogo(manifest.app)} tone="brand" size="xl" />}
          </Column>
        </Column>
      </Grid>
    );
  }
  if (layout === "fullBleed") {
    return (
      <Column
        as="main"
        fillWidth
        center
        minHeight="100dvh"
        paddingX="24"
        paddingY="64"
        overflow="hidden"
      >
        {backdrop}
        <Column maxWidth={MEASURE}>{children}</Column>
      </Column>
    );
  }
  return (
    <Column
      as="main"
      fillWidth
      center
      minHeight="100dvh"
      paddingX="16"
      paddingY="64"
      overflow="hidden"
      s={{ paddingY: "16" }}
    >
      {backdrop}
      <Column
        maxWidth="30rem"
        paddingX="48"
        paddingTop="56"
        paddingBottom="40"
        radius="xl"
        border
        background="surface"
        shadow="l"
        s={{ paddingX: "24", paddingTop: "40", paddingBottom: "32" }}
      >
        {children}
      </Column>
    </Column>
  );
}

function ErrorNote({
  shown,
  labels,
  children,
}: {
  shown: Shown;
  labels: AuthLabels;
  children?: ReactNode;
}) {
  return (
    <Feedback tone="danger" description={labels.errors[shown.code] ?? labels.errors.unknown}>
      {children}
    </Feedback>
  );
}

function emailError(labels: AuthLabels, email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return labels.emailRequired;
  if (!EMAIL.test(trimmed)) return labels.emailInvalid;
  return undefined;
}

/** Whether the app registered an icon under this name (brand marks are the app's). */
function isIconName(name: string, icons: object): name is IconName {
  return name in icons;
}

function ProviderButtons({ ctx, onError }: { ctx: ViewContext; onError: (s: Shown) => void }) {
  const { icons } = useIcons();
  const [pending, setPending] = useState<string | null>(null);
  const { adapter, spec, labels, next, providerIcons } = ctx;
  // The app's own icons win; a provider it registered none for gets its mark.
  const withMarks = useMemo(() => ({ ...providerMarks, ...icons }), [icons]);
  if (!adapter.providers || spec.providers.length === 0) return null;
  const start = async (provider: string) => {
    setPending(provider);
    try {
      await adapter.providers?.signIn({ provider, next });
    } catch (error) {
      onError(toShown(error));
      setPending(null);
    }
  };
  return (
    <IconProvider icons={withMarks}>
      <Column fillWidth gap="8">
        {spec.providers.map((id) => {
          const name = labels.providers[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
          const icon = providerIcons?.[id] ?? (isIconName(id, withMarks) ? id : undefined);
          return (
            <Button
              type="button"
              key={id}
              fillWidth
              variant="secondary"
              weight="default"
              prefixIcon={icon}
              loading={pending === id}
              disabled={pending !== null && pending !== id}
              onClick={() => void start(id)}
            >
              {labels.continueWith(name)}
            </Button>
          );
        })}
        <Row fillWidth vertical="center" gap="16" paddingY="8">
          <Line />
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            {labels.or}
          </Text>
          <Line />
        </Row>
      </Column>
    </IconProvider>
  );
}

function SignInView({ ctx, onSent }: { ctx: ViewContext; onSent: (sent: Sent) => void }) {
  const { adapter, spec, labels } = ctx;
  const hasPassword = spec.methods.includes("password") && Boolean(adapter.password);
  const emailMethod = spec.methods.find((m) => m !== "password");
  const hasEmail = Boolean(emailMethod) && Boolean(adapter.email);
  const [tab, setTab] = useState<"password" | "email">(
    hasPassword && spec.methods[0] === "password" ? "password" : hasEmail ? "email" : "password",
  );
  const [problem, setProblem] = useState<Shown | null>(null);

  return (
    <Column fillWidth gap="16">
      <ProviderButtons ctx={ctx} onError={setProblem} />
      {hasPassword && hasEmail && (
        <SegmentedControl
          fillWidth
          aria-label={labels.signIn}
          value={tab}
          onValueChange={(value) => {
            setTab(value as "password" | "email");
            setProblem(null);
          }}
          buttons={[
            { value: "password", label: labels.methods.password },
            {
              value: "email",
              label: emailMethod === "magicLink" ? labels.methods.email : labels.methods.code,
            },
          ]}
        />
      )}
      {tab === "password" && hasPassword ? (
        <PasswordSignIn ctx={ctx} problem={problem} setProblem={setProblem} />
      ) : hasEmail ? (
        <EmailSignIn
          ctx={ctx}
          problem={problem}
          setProblem={setProblem}
          onSent={onSent}
          createUser={false}
        />
      ) : null}
    </Column>
  );
}

function PasswordSignIn({
  ctx,
  problem,
  setProblem,
}: {
  ctx: ViewContext;
  problem: Shown | null;
  setProblem: (s: Shown | null) => void;
}) {
  const { adapter, labels, next, finish, go } = ctx;
  const fused = useFused();
  const [resent, setResent] = useState(false);
  const form = useForm({
    initialValues: { email: "", password: "" },
    validate: ({ email, password }) => {
      const errors: Record<string, string> = {};
      const e = emailError(labels, email);
      if (e) errors.email = e;
      if (!password) errors.password = labels.passwordRequired;
      return errors;
    },
    onSubmit: async ({ email, password }) => {
      setProblem(null);
      setResent(false);
      try {
        const result =
          (await adapter.password?.signIn({ email: email.trim(), password, next })) ?? missing();
        finish(result, email.trim());
      } catch (error) {
        setProblem(toShown(error));
      }
    },
  });
  const resend = async () => {
    try {
      await adapter.resendVerification?.({ email: form.values.email.trim(), next });
      setResent(true);
      setProblem(null);
    } catch (error) {
      setProblem(toShown(error));
    }
  };

  return (
    <Column fillWidth gap="16">
      {resent && <Feedback tone="success" description={labels.verificationSent} />}
      {problem && (
        <ErrorNote shown={problem} labels={labels}>
          {problem.code === "email_not_verified" && adapter.resendVerification && (
            <Button type="button" size="s" variant="secondary" onClick={() => void resend()}>
              {labels.resendVerification}
            </Button>
          )}
        </ErrorNote>
      )}
      <Form as="form" method="post" noValidate onSubmit={form.handleSubmit}>
        {/* The reset link belongs to the password, so it sits on the field, away from Sign in. */}
        <Column fillWidth gap="4" paddingBottom="8">
          <Column fillWidth gap={fused ? "-1" : "12"}>
            <Input
              label={labels.email}
              type="email"
              autoComplete="email"
              corners={fused ? "top" : undefined}
              {...invalid(form.field("email"), fused)}
              {...form.control("email")}
            />
            <Input
              label={labels.password}
              type="password"
              autoComplete="current-password"
              corners={fused ? "bottom" : undefined}
              {...invalid(form.field("password"), fused)}
              {...form.control("password")}
            />
          </Column>
          <GroupErrors fused={fused} fields={[form.field("email"), form.field("password")]} />
          {adapter.password?.requestReset && (
            <Row fillWidth horizontal="end">
              <Button type="button" size="s" variant="tertiary" onClick={() => go("forgot")}>
                {labels.forgotLink}
              </Button>
            </Row>
          )}
        </Column>
        <SubmitButton fillWidth arrowIcon>
          {labels.signIn}
        </SubmitButton>
      </Form>
    </Column>
  );
}

function EmailSignIn({
  ctx,
  problem,
  setProblem,
  onSent,
  createUser,
  withName = false,
  consent,
}: {
  ctx: ViewContext;
  problem: Shown | null;
  setProblem: (s: Shown | null) => void;
  onSent: (sent: Sent) => void;
  createUser: boolean;
  withName?: boolean;
  consent?: ReactNode;
}) {
  const { adapter, spec, labels, next, go } = ctx;
  const fused = useFused();
  const byLink = spec.methods.includes("magicLink");
  const form = useForm({
    initialValues: { email: "", name: "" },
    validate: ({ email }) => {
      const e = emailError(labels, email);
      return e ? { email: e } : undefined;
    },
    onSubmit: async ({ email, name }) => {
      setProblem(null);
      const address = email.trim();
      try {
        await adapter.email?.send({
          email: address,
          name: name.trim() || undefined,
          createUser,
          next,
        });
        onSent({ email: address, kind: byLink ? "link" : "code", name: name.trim() || undefined });
        go("check-email");
      } catch (error) {
        setProblem(toShown(error));
      }
    },
  });
  return (
    <Column fillWidth gap="16">
      {problem && <ErrorNote shown={problem} labels={labels} />}
      <Form as="form" method="post" noValidate onSubmit={form.handleSubmit}>
        <Column fillWidth gap={fused ? "-1" : "12"}>
          {withName && (
            <Input
              label={labels.name}
              autoComplete="name"
              corners={fused ? "top" : undefined}
              {...invalid(form.field("name"), fused)}
              {...form.control("name")}
            />
          )}
          <Input
            label={labels.email}
            type="email"
            autoComplete="email"
            corners={fused && withName ? "bottom" : undefined}
            {...invalid(form.field("email"), fused)}
            {...form.control("email")}
          />
        </Column>
        <GroupErrors fused={fused} fields={[form.field("name"), form.field("email")]} />
        {consent}
        <SubmitButton fillWidth arrowIcon>
          {byLink ? labels.sendLink : labels.sendCode}
        </SubmitButton>
      </Form>
    </Column>
  );
}

function LegalLinks({ ctx, lead }: { ctx: ViewContext; lead: string }) {
  const { terms, privacy } = ctx.spec.legal;
  if (!terms && !privacy) return null;
  return (
    <Text textVariant="body-default-s" onBackground="neutral-weak" wrap="balance">
      {lead} {terms && <SmartLink href={terms}>{ctx.labels.terms}</SmartLink>}
      {terms && privacy && ` ${ctx.labels.and} `}
      {privacy && <SmartLink href={privacy}>{ctx.labels.privacy}</SmartLink>}
    </Text>
  );
}

function SignUpView({
  ctx,
  onSent,
  extra,
}: {
  ctx: ViewContext;
  onSent: (sent: Sent) => void;
  extra?: ReactNode;
}) {
  const { adapter, spec, labels, next, finish } = ctx;
  const fused = useFused();
  const signUp = spec.signUp === false ? null : spec.signUp;
  const withName = Boolean(signUp?.fields.includes("name"));
  const needsBox =
    signUp?.consent === "checkbox" && Boolean(spec.legal.terms || spec.legal.privacy);
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [problem, setProblem] = useState<Shown | null>(null);
  const byPassword = spec.methods.includes("password") && Boolean(adapter.password?.signUp);

  const form = useForm({
    initialValues: { name: "", email: "", password: "" },
    validate: ({ email, password }) => {
      const errors: Record<string, string> = {};
      const e = emailError(labels, email);
      if (e) errors.email = e;
      if (!password) errors.password = labels.passwordRequired;
      else if (password.length < spec.minPasswordLength)
        errors.password = labels.passwordShort(spec.minPasswordLength);
      return errors;
    },
    onSubmit: async ({ name, email, password }) => {
      if (needsBox && !agreed) {
        setConsentError(true);
        return;
      }
      setProblem(null);
      try {
        const result =
          (await adapter.password?.signUp?.({
            email: email.trim(),
            password,
            name: name.trim() || undefined,
            next,
          })) ?? missing();
        finish(result, email.trim());
      } catch (error) {
        setProblem(toShown(error));
      }
    },
  });

  const consent = needsBox ? (
    <Checkbox
      checked={agreed}
      onCheckedChange={(checked) => {
        setAgreed(checked);
        if (checked) setConsentError(false);
      }}
      error={consentError}
      errorMessage={consentError ? labels.consentRequired : undefined}
      label={<LegalLinks ctx={ctx} lead={labels.agree} />}
    />
  ) : null;
  const notice = !needsBox ? <LegalLinks ctx={ctx} lead={labels.agreeNotice} /> : null;

  return (
    <Column fillWidth gap="16">
      <ProviderButtons ctx={ctx} onError={setProblem} />
      {extra}
      {byPassword ? (
        <>
          {problem && <ErrorNote shown={problem} labels={labels} />}
          <Form as="form" method="post" noValidate onSubmit={form.handleSubmit}>
            <Column fillWidth gap={fused ? "-1" : "12"}>
              {withName && (
                <Input
                  label={labels.name}
                  autoComplete="name"
                  corners={fused ? "top" : undefined}
                  {...invalid(form.field("name"), fused)}
                  {...form.control("name")}
                />
              )}
              <Input
                label={labels.email}
                type="email"
                autoComplete="email"
                corners={fused ? (withName ? "none" : "top") : undefined}
                {...invalid(form.field("email"), fused)}
                {...form.control("email")}
              />
              <Input
                label={labels.password}
                type="password"
                autoComplete="new-password"
                corners={fused ? "bottom" : undefined}
                {...invalid(form.field("password"), fused)}
                {...form.control("password")}
              />
            </Column>
            <GroupErrors
              fused={fused}
              fields={[form.field("name"), form.field("email"), form.field("password")]}
            />
            {consent}
            <SubmitButton fillWidth arrowIcon>
              {labels.createAccount}
            </SubmitButton>
          </Form>
        </>
      ) : adapter.email ? (
        <EmailSignIn
          ctx={ctx}
          problem={problem}
          setProblem={setProblem}
          onSent={onSent}
          createUser
          withName={withName}
          consent={consent}
        />
      ) : null}
      {notice && (
        <Row fillWidth horizontal="center" textVariant="body-default-s">
          {notice}
        </Row>
      )}
    </Column>
  );
}

function ForgotView({ ctx, onSent }: { ctx: ViewContext; onSent: (sent: Sent) => void }) {
  const { adapter, labels, go } = ctx;
  const fused = useFused();
  const [problem, setProblem] = useState<Shown | null>(null);
  const form = useForm({
    initialValues: { email: "" },
    validate: ({ email }) => {
      const e = emailError(labels, email);
      return e ? { email: e } : undefined;
    },
    onSubmit: async ({ email }) => {
      setProblem(null);
      try {
        await adapter.password?.requestReset?.({ email: email.trim() });
        onSent({ email: email.trim(), kind: "reset" });
        go("check-email");
      } catch (error) {
        setProblem(toShown(error));
      }
    },
  });
  return (
    <Column fillWidth gap="16">
      {problem && <ErrorNote shown={problem} labels={labels} />}
      <Form as="form" method="post" noValidate onSubmit={form.handleSubmit}>
        <Column fillWidth gap={fused ? "-1" : "12"}>
          <Input
            label={labels.email}
            type="email"
            autoComplete="email"
            {...invalid(form.field("email"), fused)}
            {...form.control("email")}
          />
        </Column>
        <GroupErrors fused={fused} fields={[form.field("email")]} />
        <SubmitButton fillWidth arrowIcon>
          {labels.sendReset}
        </SubmitButton>
      </Form>
    </Column>
  );
}

function ResetView({ ctx, token }: { ctx: ViewContext; token: string | null }) {
  const { adapter, spec, labels, next, finish } = ctx;
  const fused = useFused();
  const [problem, setProblem] = useState<Shown | null>(null);
  const form = useForm({
    initialValues: { password: "" },
    validate: ({ password }) => {
      if (!password) return { password: labels.passwordRequired };
      if (password.length < spec.minPasswordLength)
        return { password: labels.passwordShort(spec.minPasswordLength) };
      return undefined;
    },
    onSubmit: async ({ password }) => {
      setProblem(null);
      try {
        finish((await adapter.password?.reset?.({ password, token, next })) ?? missing());
      } catch (error) {
        setProblem(toShown(error));
      }
    },
  });
  return (
    <Column fillWidth gap="16">
      {problem && <ErrorNote shown={problem} labels={labels} />}
      <Form as="form" method="post" noValidate onSubmit={form.handleSubmit}>
        <Column fillWidth gap={fused ? "-1" : "12"}>
          <Input
            label={labels.newPassword}
            type="password"
            autoComplete="new-password"
            {...invalid(form.field("password"), fused)}
            {...form.control("password")}
          />
        </Column>
        <GroupErrors fused={fused} fields={[form.field("password")]} />
        <SubmitButton fillWidth arrowIcon>
          {labels.savePassword}
        </SubmitButton>
      </Form>
    </Column>
  );
}

function CheckEmailView({ ctx, sent }: { ctx: ViewContext; sent: Sent }) {
  const { adapter, spec, labels, next, finish, go, codeLength, resendAfter } = ctx;
  // Starts counting on the first paint, so "Send again" never flashes enabled.
  const [left, setLeft] = useCountdown(resendAfter);
  const [problem, setProblem] = useState<Shown | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const withCode =
    (sent.kind === "link" || sent.kind === "code") &&
    spec.methods.includes("emailCode") &&
    Boolean(adapter.email?.verifyCode);
  const line = {
    link: labels.sentLink,
    code: labels.sentCode,
    reset: labels.sentReset,
    confirm: labels.sentConfirm,
  }[sent.kind](sent.email);

  const resend = async () => {
    setProblem(null);
    setBusy(true);
    try {
      if (sent.kind === "reset") await adapter.password?.requestReset?.({ email: sent.email });
      else if (sent.kind === "confirm")
        await adapter.resendVerification?.({ email: sent.email, next });
      else
        await adapter.email?.send({
          email: sent.email,
          name: sent.name,
          createUser: spec.signUp !== false,
          next,
        });
      setLeft(resendAfter);
    } catch (error) {
      const shown = toShown(error);
      setProblem(shown);
      if (shown.retryAfter) setLeft(shown.retryAfter);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (code: string) => {
    setProblem(null);
    setBusy(true);
    try {
      finish(
        (await adapter.email?.verifyCode?.({ email: sent.email, code, next })) ?? missing(),
        sent.email,
      );
    } catch (error) {
      setProblem(toShown(error));
      setAttempt((n) => n + 1);
      setBusy(false);
    }
  };

  const canResend = sent.kind === "confirm" ? Boolean(adapter.resendVerification) : true;

  return (
    <Column fillWidth gap="16" horizontal="center">
      <Text
        textVariant="body-default-m"
        onBackground="neutral-medium"
        align="center"
        wrap="balance"
      >
        {line}
      </Text>
      {problem && <ErrorNote shown={problem} labels={labels} />}
      {withCode && (
        <Column fillWidth gap="8" horizontal="center">
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            {labels.code}
          </Text>
          <OTPInput
            key={attempt}
            length={codeLength}
            autoFocus
            disabled={busy}
            error={problem?.code === "invalid_code"}
            onComplete={(code) => void verify(code)}
          />
        </Column>
      )}
      {canResend && (
        <Button
          type="button"
          fillWidth
          variant="secondary"
          loading={busy && !withCode}
          disabled={left > 0 || busy}
          onClick={() => void resend()}
        >
          {left > 0 ? labels.resendIn(left) : labels.resend}
        </Button>
      )}
      {sent.kind !== "confirm" && (
        <Button
          type="button"
          size="s"
          variant="tertiary"
          onClick={() => go(sent.kind === "reset" ? "forgot" : "sign-in")}
        >
          {labels.otherEmail}
        </Button>
      )}
    </Column>
  );
}

function TwoFactorView({
  ctx,
  twoFactor,
}: {
  ctx: ViewContext;
  twoFactor: NonNullable<AuthAdapter["twoFactor"]>;
}) {
  const { adapter, labels, next, finish, go, codeLength } = ctx;
  const fused = useFused();
  const [backup, setBackup] = useState(false);
  const [trust, setTrust] = useState(false);
  const [problem, setProblem] = useState<Shown | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const verify = async (code: string) => {
    setProblem(null);
    setBusy(true);
    try {
      const result = backup
        ? ((await twoFactor.verifyBackupCode?.({ code, next })) ?? missing())
        : await twoFactor.verify({ code, trustDevice: trust, next });
      finish(result);
    } catch (error) {
      setProblem(toShown(error));
      setAttempt((n) => n + 1);
      setBusy(false);
    }
  };

  const backupForm = useForm({
    initialValues: { code: "" },
    validate: ({ code }) => (code.trim() ? undefined : { code: labels.backupCode }),
    onSubmit: ({ code }) => verify(code.trim()),
  });

  const otherAccount = async () => {
    await adapter.signOut?.();
    go("sign-in");
  };

  return (
    <Column fillWidth gap="16">
      {problem && <ErrorNote shown={problem} labels={labels} />}
      {backup ? (
        <Form as="form" method="post" noValidate onSubmit={backupForm.handleSubmit}>
          <Column fillWidth gap={fused ? "-1" : "12"}>
            <Input
              label={labels.backupCode}
              autoComplete="one-time-code"
              {...invalid(backupForm.field("code"), fused)}
              {...backupForm.control("code")}
            />
          </Column>
          <GroupErrors fused={fused} fields={[backupForm.field("code")]} />
          <SubmitButton fillWidth arrowIcon>
            {labels.verify}
          </SubmitButton>
        </Form>
      ) : (
        <Column fillWidth gap="8" horizontal="center">
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            {labels.twoFactorCode}
          </Text>
          <OTPInput
            key={attempt}
            length={codeLength}
            autoFocus
            disabled={busy}
            error={problem !== null}
            onComplete={(code) => void verify(code)}
          />
          {twoFactor.trustDevice && (
            <Row fillWidth horizontal="center" paddingTop="8">
              <Checkbox checked={trust} onCheckedChange={setTrust} label={labels.trustDevice} />
            </Row>
          )}
        </Column>
      )}
      <Column fillWidth gap="4" horizontal="center">
        {twoFactor.verifyBackupCode && (
          <Button
            type="button"
            size="s"
            variant="tertiary"
            onClick={() => {
              setBackup((b) => !b);
              setProblem(null);
            }}
          >
            {backup ? labels.useAuthenticator : labels.useBackupCode}
          </Button>
        )}
        {adapter.signOut && (
          <Button type="button" size="s" variant="tertiary" onClick={() => void otherAccount()}>
            {labels.otherAccount}
          </Button>
        )}
      </Column>
    </Column>
  );
}

function FlowFooter({
  ctx,
  view,
  footer,
}: {
  ctx: ViewContext;
  view: AuthView;
  footer?: ReactNode;
}) {
  const { spec, labels, go } = ctx;
  let switcher: ReactNode = null;
  if (view === "sign-in" && spec.signUp === false) {
    // Sign-up is closed: still a way forward for someone without an invitation.
    switcher = spec.access ? (
      <>
        <Text onBackground="neutral-weak">{labels.noAccount}</Text>
        <Button size="s" variant="tertiary" href={spec.access.href}>
          {spec.access.label ?? labels.requestAccess}
        </Button>
      </>
    ) : (
      <Text onBackground="neutral-weak">{labels.askForInvite}</Text>
    );
  } else if (view === "sign-in") {
    switcher = (
      <>
        <Text onBackground="neutral-weak">{labels.noAccount}</Text>
        <Button type="button" size="s" variant="tertiary" onClick={() => go("sign-up")}>
          {labels.signUpLink}
        </Button>
      </>
    );
  } else if (view === "sign-up") {
    switcher = (
      <>
        <Text onBackground="neutral-weak">{labels.hasAccount}</Text>
        <Button type="button" size="s" variant="tertiary" onClick={() => go("sign-in")}>
          {labels.signInLink}
        </Button>
      </>
    );
  } else if (view !== "two-factor" && view !== "check-email") {
    switcher = (
      <Button
        type="button"
        size="s"
        variant="tertiary"
        prefixIcon="arrowLeft"
        onClick={() => go("sign-in")}
      >
        {labels.backToSignIn}
      </Button>
    );
  }
  const { terms, privacy } = spec.legal;
  return (
    <Column fillWidth gap="12" horizontal="center">
      <Line maxWidth="40" marginBottom="8" />
      {switcher && (
        <Row fillWidth center gap="4" wrap textVariant="body-default-s">
          {switcher}
        </Row>
      )}
      {(terms || privacy) && view !== "sign-up" && (
        <Row fillWidth center gap="12" textVariant="label-default-s">
          {terms && (
            <SmartLink href={terms}>
              <Text onBackground="neutral-weak">{labels.terms}</Text>
            </SmartLink>
          )}
          {privacy && (
            <SmartLink href={privacy}>
              <Text onBackground="neutral-weak">{labels.privacy}</Text>
            </SmartLink>
          )}
        </Row>
      )}
      {footer}
    </Column>
  );
}
