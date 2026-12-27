import type { AppIdentity } from "../app/manifest.js";

/**
 * The Logo props for an app's identity: its mark (or a monogram) with the name
 * beside it, drawn when the app has a wordmark and set in the heading font
 * otherwise. `name` is the name as shown, for an app that translates it.
 */
export const identityLogo = (
  { name, logo, wordmark }: AppIdentity,
  shown: string = name,
): {
  icon?: string;
  wordmark?: AppIdentity["wordmark"];
  alt?: string;
  text?: string;
  monogram?: boolean;
} =>
  wordmark ? { icon: logo, wordmark, alt: shown } : { icon: logo, text: shown, monogram: !logo };
