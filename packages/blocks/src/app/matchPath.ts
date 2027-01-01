/** A href's path: no query, hash or trailing slash. */
export function pathOf(href: string): string {
  return (href.split(/[?#]/)[0] ?? "").replace(/\/$/, "") || "/";
}

/** How well a path selects an href: its length on a match, -1 when it does not. */
export function matchLength(pathname: string, href: string): number {
  const path = pathOf(href);
  const current = pathOf(pathname);
  if (current === path) return path.length + 1;
  if (path !== "/" && current.startsWith(`${path}/`)) return path.length;
  return -1;
}
