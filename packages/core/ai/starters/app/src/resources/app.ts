import type { IconName } from "@once-ui-system/core";

// Everything the shell shows that is about your product. Edit this file; the
// shell, the breadcrumb and the command palette all read from it.

export const app = {
  name: "Acme",
  // Page titles read "<Page> · Acme"; see `metadata` in src/app/layout.tsx.
  description: "The Acme app",
};

export const user = {
  name: "Jane Doe",
  email: "jane@example.com",
  avatar: "", // an image URL, or "" for initials
};

// The workspaces the switcher on top of the sidebar lists. One is fine.
export const workspaces = [{ value: "acme", label: "Acme", description: "Owner" }];

export type NavLink = { href: string; label: string; icon: IconName };
export type NavSection = { key: string; items: NavLink[] };

// Flat sections, split by a line in the sidebar. Every link takes an icon: the
// folded sidebar is an icon rail. Every href needs a page under src/app/(app)/.
export const nav: NavSection[] = [
  { key: "main", items: [{ href: "/home", label: "Home", icon: "home" }] },
  { key: "settings", items: [{ href: "/settings/profile", label: "Profile", icon: "person" }] },
];

/** Every link in `nav`, in order. */
export const navLinks: NavLink[] = nav.flatMap((section) => section.items);
