/**
 * Plain helpers for the consent screen, kept out of the "use client" module
 * so a server consent page can call them: a function exported from a client
 * module is a client reference on the server, and calling it throws
 * (React #441).
 */

/** A logo or avatar on the screen: an image or, failing that, a letter. */
export type ConsentAvatar = { src: string; unoptimized?: boolean } | { value: string };

/**
 * The connecting app's logo: its own mark when the redirect URI proves who it
 * is, else the https logo it registered, else its initial. Never pick a mark
 * by name: anyone can register a client called "Claude".
 */
export function consentClientAvatar(client: {
  name: string;
  mark?: string | null;
  logo?: string | null;
}): ConsentAvatar {
  if (client.mark) return { src: client.mark };
  if (client.logo?.startsWith("https://")) return { src: client.logo, unoptimized: true };
  return { value: (client.name.trim().slice(0, 1) || "?").toUpperCase() };
}

/** The host a redirect URI sends the person back to, or a scheme for apps (cursor://). */
export function consentReturnHost(redirectUri: string | null | undefined): string | null {
  if (!redirectUri) return null;
  try {
    const url = new URL(redirectUri);
    return url.host || url.protocol.replace(/:$/, "");
  } catch {
    return null;
  }
}
