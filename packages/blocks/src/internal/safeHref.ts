const ALLOWED_SCHEMES = new Set(["http", "https", "mailto", "tel", "sms"]);

/**
 * The href when it is safe to navigate to, otherwise `undefined`: the same rule as core's
 * links (`javascript:`, `data:` and other schemes are dropped, even with whitespace or control
 * characters inside; relative paths, `#hash` and `?query` pass).
 */
export function safeHref(href: string | null | undefined): string | undefined {
  if (href == null) return undefined;
  const trimmed = href.trim();
  if (!trimmed) return undefined;
  const scheme = trimmed
    // biome-ignore lint/suspicious/noControlCharactersInRegex: stripping control characters is the point
    .replace(/[\u0000-\u001F\u007F\s]/g, "")
    .match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (scheme && !ALLOWED_SCHEMES.has(scheme[1].toLowerCase())) return undefined;
  return trimmed;
}
