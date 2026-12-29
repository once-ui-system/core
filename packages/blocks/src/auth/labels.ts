import type { AuthErrorCode } from "./types.js";

/**
 * Every string the sign-in flow shows. Pass a partial object as `labels` and
 * the rest keeps its default; `authLabelsHu` is the Hungarian set, ready to
 * pass whole.
 */
export interface AuthLabels {
  titles: {
    signIn: (app: string) => string;
    signUp: string;
    forgot: string;
    reset: string;
    checkEmail: string;
    twoFactor: string;
  };
  /** The sign-in tabs: password, a link by email, a code by email. */
  methods: { password: string; email: string; code: string };
  email: string;
  password: string;
  newPassword: string;
  name: string;
  signIn: string;
  createAccount: string;
  sendLink: string;
  sendCode: string;
  sendReset: string;
  savePassword: string;
  forgotLink: string;
  or: string;
  continueWith: (provider: string) => string;
  /** Names for providers whose id is not their name. */
  providers: Record<string, string>;
  noAccount: string;
  signUpLink: string;
  /** Shown when a sign-up link reaches a flow whose sign-up is closed. */
  signUpClosed: string;
  /** The link to `auth.access` while sign-up is closed. */
  requestAccess: string;
  /** While sign-up is closed and the app gave no `access` page. */
  askForInvite: string;
  /** The plan the visitor picked. `checkout`: it has a price and a page to pay on next. */
  plan: (plan: { name: string; price?: string; checkout: boolean }) => string;
  hasAccount: string;
  signInLink: string;
  backToSignIn: string;
  terms: string;
  privacy: string;
  agree: string;
  agreeNotice: string;
  and: string;
  sentLink: (email: string) => string;
  sentCode: (email: string) => string;
  sentReset: (email: string) => string;
  sentConfirm: (email: string) => string;
  code: string;
  verifyCode: string;
  resend: string;
  resendIn: (seconds: number) => string;
  otherEmail: string;
  twoFactorCode: string;
  useBackupCode: string;
  useAuthenticator: string;
  backupCode: string;
  trustDevice: string;
  otherAccount: string;
  verify: string;
  resendVerification: string;
  verificationSent: string;
  passwordSaved: string;
  emailRequired: string;
  emailInvalid: string;
  passwordRequired: string;
  passwordShort: (min: number) => string;
  consentRequired: string;
  resetLinkMissing: string;
  errors: Record<AuthErrorCode, string>;
}

export const defaultAuthLabels: AuthLabels = {
  titles: {
    signIn: (app) => `Sign in to ${app}`,
    signUp: "Create your account",
    forgot: "Reset your password",
    reset: "Choose a new password",
    checkEmail: "Check your email",
    twoFactor: "Two-step verification",
  },
  methods: { password: "Password", email: "Email link", code: "Email code" },
  email: "Email",
  password: "Password",
  newPassword: "New password",
  name: "Name",
  signIn: "Sign in",
  createAccount: "Create account",
  sendLink: "Email me a sign-in link",
  sendCode: "Email me a code",
  sendReset: "Send reset link",
  savePassword: "Save password",
  forgotLink: "Forgot password?",
  or: "or",
  continueWith: (provider) => `Continue with ${provider}`,
  providers: { github: "GitHub", gitlab: "GitLab", linkedin: "LinkedIn" },
  noAccount: "No account yet?",
  signUpLink: "Sign up",
  signUpClosed: "Sign-up is by invitation for now.",
  requestAccess: "Request access",
  askForInvite: "Ask your team for an invitation.",
  plan: ({ name, price, checkout }) =>
    `You picked ${name}${price ? `, ${price}` : ""}.${checkout ? " Checkout comes next." : ""}`,
  hasAccount: "Already have an account?",
  signInLink: "Sign in",
  backToSignIn: "Back to sign in",
  terms: "Terms",
  privacy: "Privacy",
  agree: "I agree to the",
  agreeNotice: "By continuing you agree to the",
  and: "and",
  sentLink: (email) => `We sent a sign-in link to ${email}.`,
  sentCode: (email) => `We sent a code to ${email}.`,
  sentReset: (email) => `If ${email} has an account, a reset link is on its way.`,
  sentConfirm: (email) => `We sent a confirmation link to ${email}.`,
  code: "Code from the email",
  verifyCode: "Sign in",
  resend: "Send again",
  resendIn: (seconds) => `Send again in ${seconds}s`,
  otherEmail: "Use another email",
  twoFactorCode: "Code from your authenticator app",
  useBackupCode: "Use a backup code",
  useAuthenticator: "Use your authenticator app",
  backupCode: "Backup code",
  trustDevice: "Trust this device for 30 days",
  otherAccount: "Use another account",
  verify: "Verify",
  resendVerification: "Send the confirmation email again",
  verificationSent: "Confirmation email sent.",
  passwordSaved: "Password saved. Sign in with it.",
  emailRequired: "Enter your email address.",
  emailInvalid: "Enter a valid email address.",
  passwordRequired: "Enter your password.",
  passwordShort: (min) => `Use at least ${min} characters.`,
  consentRequired: "Tick the box to continue.",
  resetLinkMissing: "This reset link is no longer valid. Request a new one.",
  errors: {
    invalid_credentials: "That email and password don't match.",
    email_not_verified: "Confirm your email address first.",
    user_exists: "An account with this email already exists. Sign in instead.",
    weak_password: "Choose a stronger password.",
    signup_closed: "Sign-up is closed for now.",
    invalid_code: "That code didn't match. Try the newest one.",
    expired_link: "That link has expired. Request a new one.",
    rate_limited: "Too many tries. Wait a moment and try again.",
    provider_error: "Signing in with that provider didn't work. Try again.",
    network: "Can't reach the server. Check your connection.",
    unknown: "Something went wrong. Try again.",
  },
};

export const authLabelsHu: AuthLabels = {
  titles: {
    signIn: (app) => `Belépés: ${app}`,
    signUp: "Fiók létrehozása",
    forgot: "Jelszó visszaállítása",
    reset: "Új jelszó megadása",
    checkEmail: "Nézd meg a leveleid",
    twoFactor: "Kétlépcsős azonosítás",
  },
  methods: { password: "Jelszó", email: "Email link", code: "Email kód" },
  email: "Email",
  password: "Jelszó",
  newPassword: "Új jelszó",
  name: "Név",
  signIn: "Belépés",
  createAccount: "Fiók létrehozása",
  sendLink: "Belépő link küldése",
  sendCode: "Kód küldése",
  sendReset: "Visszaállító link küldése",
  savePassword: "Jelszó mentése",
  forgotLink: "Elfelejtett jelszó?",
  or: "vagy",
  continueWith: (provider) => `Folytatás ezzel: ${provider}`,
  providers: { github: "GitHub", gitlab: "GitLab", linkedin: "LinkedIn" },
  noAccount: "Még nincs fiókod?",
  signUpLink: "Regisztráció",
  signUpClosed: "A regisztráció most csak meghívóval lehetséges.",
  requestAccess: "Hozzáférés kérése",
  askForInvite: "Kérj meghívót a csapatodtól.",
  plan: ({ name, price, checkout }) =>
    `A választott csomag: ${name}${price ? `, ${price}` : ""}.${checkout ? " A fizetés a következő lépés." : ""}`,
  hasAccount: "Van már fiókod?",
  signInLink: "Belépés",
  backToSignIn: "Vissza a belépéshez",
  terms: "Felhasználási feltételeket",
  privacy: "Adatkezelési tájékoztatót",
  agree: "Elfogadom a",
  agreeNotice: "A folytatással elfogadod a",
  and: "és az",
  sentLink: (email) => `Belépő linket küldtünk ide: ${email}.`,
  sentCode: (email) => `Kódot küldtünk ide: ${email}.`,
  sentReset: (email) => `Ha a(z) ${email} címhez tartozik fiók, úton a visszaállító link.`,
  sentConfirm: (email) => `Megerősítő linket küldtünk ide: ${email}.`,
  code: "Kód a levélből",
  verifyCode: "Belépés",
  resend: "Újraküldés",
  resendIn: (seconds) => `Újraküldés ${seconds} mp múlva`,
  otherEmail: "Másik email cím",
  twoFactorCode: "Kód a hitelesítő alkalmazásból",
  useBackupCode: "Tartalék kód használata",
  useAuthenticator: "Hitelesítő alkalmazás használata",
  backupCode: "Tartalék kód",
  trustDevice: "Ez az eszköz 30 napig megbízható",
  otherAccount: "Másik fiók",
  verify: "Ellenőrzés",
  resendVerification: "Megerősítő levél újraküldése",
  verificationSent: "Elküldtük a megerősítő levelet.",
  passwordSaved: "A jelszót elmentettük. Lépj be vele.",
  emailRequired: "Add meg az email címed.",
  emailInvalid: "Érvényes email címet adj meg.",
  passwordRequired: "Add meg a jelszavad.",
  passwordShort: (min) => `Legalább ${min} karakter legyen.`,
  consentRequired: "A folytatáshoz pipáld be a négyzetet.",
  resetLinkMissing: "Ez a visszaállító link már nem érvényes. Kérj újat.",
  errors: {
    invalid_credentials: "Az email cím és a jelszó nem egyezik.",
    email_not_verified: "Előbb erősítsd meg az email címed.",
    user_exists: "Ezzel az email címmel már van fiók. Lépj be inkább.",
    weak_password: "Válassz erősebb jelszót.",
    signup_closed: "A regisztráció most zárva van.",
    invalid_code: "A kód nem egyezik. Próbáld a legújabbat.",
    expired_link: "A link lejárt. Kérj újat.",
    rate_limited: "Túl sok próbálkozás. Várj egy kicsit.",
    provider_error: "A belépés ezzel a szolgáltatóval nem sikerült. Próbáld újra.",
    network: "Nem érjük el a szervert. Nézd meg a kapcsolatot.",
    unknown: "Valami hiba történt. Próbáld újra.",
  },
};
