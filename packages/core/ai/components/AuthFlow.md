# AuthFlow (from `@once-ui-system/blocks`)
Whole sign-in flow (password, link, code, reset, 2FA) from app.json's auth
- manifest: AuthManifest
- adapter: AuthAdapter
- view?: AuthView
- search?: AuthSearch
- onViewChange?: (view: AuthView) => void
- next?: string
- onSignedIn?: (next: string) => void
- error?: AuthErrorCode | null
- labels?: AuthLabelsInput
- plans?: Record<string, AuthPlan>
- aside, backdrop, notice, signUpExtra, footer?: ReactNode
- providerIcons?: Record<string, IconName>
- mascot?: boolean | ((pose: AuthMascotPose) => ReactNode)
- resendAfter?: number = 60
- codeLength?: number = 6

## Types

```ts
type AppIdentity = { name: string; logo?: string; wordmark?: string | { light: string; dark: string }; home: string }
type AuthAdapter = { password?: { signIn(input: { email: string; password: string } & AuthNext): Promise<AuthResult>; signUp?( input: { email: string; password: string; name?: string } & AuthNext, ): Promise<AuthResult>; /** Emails a link back to the flow's `reset` view. */ requestReset?(input: { email: string }): Promise<void>; /** Sets the new password. `token` is the reset link's, for providers that put one in the URL. */ reset?(input: { password: string; token: string | null } & AuthNext): Promise<AuthResult>; }; email?: { send(input: { email: string; name?: string; createUser: boolean } & AuthNext): Promise<void>; /** Signs in with the code from that email. */ verifyCode?(input: { email: string; code: string } & AuthNext): Promise<AuthResult>; }; providers?: { signIn(input: { provider: string } & AuthNext): Promise<void>; }; resendVerification?: ((input: { email: string; } & AuthNext) => Promise<void>) | undefined; twoFactor?: { verify(input: { code: string; trustDevice: boolean } & AuthNext): Promise<AuthResult>; verifyBackupCode?(input: { code: string } & AuthNext): Promise<AuthResult>; /** Offer "Trust this device" (Better Auth has it; Supabase does not). */ trustDevice?: boolean; }; signOut?: (() => Promise<void>) | undefined }
type AuthConsent = "checkbox" | "notice"
type AuthErrorCode = "invalid_credentials" | "email_not_verified" | "user_exists" | "weak_password" | "signup_closed" | "invalid_code" | "expired_link" | "rate_limited" | "provider_error" | "network" | unknown
type AuthFieldStyle = "separate" | "fused"
// type AuthLabelsInput is one of these strings: titles methods email password newPassword name signIn createAccount sendLink sendCode sendReset savePassword forgotLink or continueWith providers noAccount signUpLink signUpClosed requestAccess askForInvite plan hasAccount signInLink backToSignIn terms privacy agree agreeNotice and sentLink sentCode sentReset sentConfirm code verifyCode resend resendIn otherEmail twoFactorCode useBackupCode useAuthenticator backupCode trustDevice otherAccount verify resendVerification verificationSent passwordSaved emailRequired emailInvalid passwordRequired passwordShort consentRequired resetLinkMissing errors
type AuthLayout = "centered" | "split" | "fullBleed"
type AuthManifest = { app: AppIdentity; auth?: AuthSpec }
type AuthMascotPose = { mood: MascotMood; state: MascotState; lookAt: "pointer" | "center" | { x: number; y: number } }
type AuthMethod = "password" | "magicLink" | "emailCode"
type AuthNext = { next: string }
type AuthPlan = { name: string; price?: string; next?: string }
type AuthResult = { status: "signedIn"; } | { status: "verifyEmail"; email: string; } | { status: "twoFactor"; } | { status: "passwordChanged"; }
type AuthSearch = URLSearchParams | Record<string, string | string[] | undefined>
type AuthSignUpSpec = { consent?: AuthConsent; fields?: "name"[] }
type AuthSpec = { signIn?: string; after?: string; methods?: AuthMethod[]; providers?: string[]; signUp?: false | AuthSignUpSpec; access?: { href: string; label?: string }; plans?: Record<string, AuthPlan>; legal?: { terms?: string; privacy?: string }; layout?: AuthLayout; fields?: AuthFieldStyle; twoFactor?: boolean; password?: { minLength?: number } }
type AuthView = "forgot" | "reset" | `sign-${"in" | "up"}` | "check-email" | "two-factor"
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
// type MascotMood is one of these strings: neutral happy surprised sad skeptical wink focused determined love excited laughing embarrassed crying angry confused
type MascotState = "idle" | "listening" | "thinking" | "speaking" | "sleeping"
```
