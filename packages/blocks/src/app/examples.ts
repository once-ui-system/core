import type { AppManifest } from "./manifest.js";

/**
 * A worked `app.json`: a publishing workspace laid out as Aveiro 2.0's rail
 * is (Home; what a workspace makes; what works across it; the platform for
 * admins), with the help menu, bell and account at the foot, four tabs in a
 * floating bar on a phone with pull to refresh, and theme, density and text
 * size (on phones too) left to the person.
 */
export const appExampleManifest: AppManifest = {
  $schema: "https://once-ui.com/schema/app.v1.json",
  version: 1,
  app: { name: "Fjell", home: "/{workspace}/home" },
  appearance: {
    theme: { default: "dark", userAdjustable: true },
    density: { default: "compact", userAdjustable: true },
    scaling: { default: "100", userAdjustable: true, options: ["95", "100", "105"] },
    mobileSize: { default: "16", userAdjustable: true, options: ["16", "17", "18"] },
    border: { default: "rounded" },
    persist: "account",
  },
  roles: ["viewer", "editor", "admin", "owner"],
  workspaces: { route: "/{workspace}", create: "/new" },
  auth: {
    signIn: "/auth",
    protect: ["/{workspace}/**", "/account/**"],
    onboarding: "/welcome",
    methods: ["password", "magicLink"],
    providers: ["google", "github"],
    signUp: { consent: "notice" },
    legal: { terms: "/terms-of-use", privacy: "/privacy-policy" },
    layout: "centered",
  },
  entry: { splash: "mascot" },
  nav: {
    rail: "icons",
    sections: [
      {
        id: "top",
        items: [{ id: "home", label: "Home", icon: "home", href: "/{workspace}/home" }],
      },
      {
        id: "create",
        label: "Create",
        items: [
          { id: "sites", label: "Sites", icon: "globe", href: "/{workspace}/sites" },
          {
            id: "newsletters",
            label: "Newsletters",
            icon: "mail",
            href: "/{workspace}/audience",
            can: ["audience.create", "audience.send"],
          },
          { id: "social", label: "Social", icon: "calendar", href: "/{workspace}/social" },
          {
            id: "products",
            label: "Products",
            icon: "shoppingBag",
            href: "/{workspace}/monetization",
            can: ["monetization.manage", "monetization.payments"],
          },
        ],
      },
      {
        id: "workspace",
        label: "Workspace",
        items: [
          { id: "agents", label: "Agents", icon: "sparkle", href: "/{workspace}/chat" },
          {
            id: "inbox",
            label: "Inbox",
            icon: "inbox",
            href: "/{workspace}/inbox",
            feature: "messaging",
            badge: "inbox",
          },
          {
            id: "analytics",
            label: "Analytics",
            icon: "barChart",
            href: "/{workspace}/analytics",
          },
          { id: "brand", label: "Brand", icon: "swatch", href: "/{workspace}/brand" },
        ],
      },
      {
        id: "platform",
        label: "Platform",
        items: [{ id: "admin", label: "Admin", icon: "security", href: "/admin", role: "admin" }],
      },
    ],
    foot: ["help", "feedback", "changelog", "docs", "search", "notifications", "account"],
  },
  phone: {
    tabBar: ["home", "sites", "social", "inbox"],
    more: true,
    style: "floating",
    onScroll: "shrink",
    pullToRefresh: true,
  },
  commands: { shortcut: "mod+k", sources: ["nav", "workspaces", "settings"] },
  settings: {
    account: ["profile", "security", "appearance"],
    workspace: ["general", "members", "billing"],
  },
  billing: { plans: "/{workspace}/billing/plans", banner: "trial" },
  notifications: { bell: true },
  feedback: { provider: "chirio", board: "fjell" },
  docs: "https://docs.example.com",
  slots: { "rail.aboveFoot": "StorageMeter", "main.banner": "TrialBanner" },
};
