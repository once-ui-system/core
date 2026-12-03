const warned = new Set<string>();

/**
 * Development only: a layout box whose `maxWidth` is a bare number between 10
 * and 120. In 2.x a number was rem, so `maxWidth={90}` was 90rem; in 3.0 it is
 * 90 px, which collapses a page to a sliver. Warns once per component and
 * value. The validator (`size.rem`) catches the same thing before it runs.
 */
export function warnRemMaxWidth(component: string, maxWidth: unknown): void {
  if (process.env.NODE_ENV === "production") return;
  if (typeof maxWidth !== "number" || maxWidth < 10 || maxWidth >= 120) return;
  const key = `${component}:${maxWidth}`;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(
    `<${component} maxWidth={${maxWidth}}> is ${maxWidth}px: a number is on the token scale since 3.0 (it was rem in 2.x). For ${maxWidth}rem write maxWidth="${maxWidth}rem"; for ${maxWidth}px write maxWidth="${maxWidth}".`,
  );
}
