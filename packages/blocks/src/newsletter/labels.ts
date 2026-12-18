/**
 * Every string the newsletter blocks show. Pass a partial object as `labels`
 * and the rest keeps its default; `newsletterLabelsHu` is the Hungarian set.
 *
 * `consent` is the sentence a person agrees to, on the sign-up box and the
 * settings row alike. An app that stores it as the record of consent keeps
 * one copy and passes it to both.
 */
export interface NewsletterLabels {
  /** The opt-in box's label and the setting's description. */
  consent: string;
  /** The signup card's heading. */
  title: string;
  /** The line under the signup card's heading. */
  description: string;
  /** The email field's label. */
  email: string;
  /** The button. */
  subscribe: string;
  /** Shown in place of the field once the address is in. */
  thanks: string;
  /** Shown under the field when subscribing failed without a message of its own. */
  failed: string;
  /** The settings row's label. */
  setting: string;
  /** Shown under the settings row when the newsletter is not set up. */
  unavailable: string;
}

export const newsletterLabels: NewsletterLabels = {
  consent: "Send me product news by email. I can unsubscribe at any time.",
  title: "Get product news by email",
  description: "What shipped and what's next, a couple of times a month.",
  email: "Email",
  subscribe: "Subscribe",
  thanks: "You're on the list. Check your inbox to confirm.",
  failed: "Couldn't subscribe. Try again in a moment.",
  setting: "Newsletter",
  unavailable: "The newsletter isn't set up yet.",
};

export const newsletterLabelsHu: NewsletterLabels = {
  consent: "Kérek e-mailben termékhíreket. Bármikor leiratkozhatok.",
  title: "Termékhírek e-mailben",
  description: "Mi jelent meg, és mi jön ezután, havonta egy-két alkalommal.",
  email: "E-mail-cím",
  subscribe: "Feliratkozom",
  thanks: "Feliratkoztál. Nézd meg a postafiókodat, és erősítsd meg.",
  failed: "Nem sikerült feliratkozni. Próbáld újra kicsit később.",
  setting: "Hírlevél",
  unavailable: "A hírlevél még nincs beállítva.",
};

export const resolveNewsletterLabels = (labels?: Partial<NewsletterLabels>): NewsletterLabels => ({
  ...newsletterLabels,
  ...labels,
});
