/** The shell's own words. Pass `labels` to AppShell for another language. */
export interface AppShellLabels {
  nav: string;
  help: string;
  feedback: string;
  changelog: string;
  docs: string;
  search: string;
  notifications: string;
  noNotifications: string;
  settings: string;
  account: string;
  security: string;
  workspaceSettings: string;
  plans: string;
  signOut: string;
  more: string;
  newWorkspace: string;
  appearance: string;
  theme: string;
  density: string;
  scaling: string;
  mobileSize: string;
  border: string;
  tint: string;
  emphasis: string;
  accent: string;
  pages: string;
  workspaces: string;
  newTag: string;
  /** The Customize dialog, its row in the sidebar and its ⌘K row. */
  customize: string;
  sidebar: string;
  phoneTabs: string;
  tabBar: string;
  /** Above the pages that can take the picked slot; `{name}` is the page in it. */
  swapTab: string;
  addTab: string;
  alwaysShown: string;
  resetNav: string;
  done: string;
  close: string;
  /** The page header's info icon. */
  about: string;
  moveToMore: string;
  keepInSidebar: string;
  openInNewTab: string;
  values: Record<string, string>;
}

export const defaultAppShellLabels: AppShellLabels = {
  nav: "Main",
  help: "Help",
  feedback: "Send feedback",
  changelog: "What's new",
  docs: "Docs",
  search: "Search",
  notifications: "Notifications",
  noNotifications: "You're all caught up.",
  settings: "Settings",
  account: "Account",
  security: "Security",
  workspaceSettings: "Workspace",
  plans: "Plans and billing",
  signOut: "Sign out",
  more: "More",
  newWorkspace: "New workspace",
  appearance: "Appearance",
  theme: "Theme",
  density: "Density",
  scaling: "Text size",
  mobileSize: "Text size on phones",
  border: "Corners",
  tint: "Highlight",
  emphasis: "Highlight style",
  accent: "Accent",
  pages: "Pages",
  workspaces: "Workspaces",
  newTag: "New",
  customize: "Customize sidebar",
  sidebar: "Sidebar",
  phoneTabs: "Phone tabs",
  tabBar: "Tab bar",
  swapTab: "Swap {name} with",
  addTab: "Pick a page",
  alwaysShown: "Always shown",
  resetNav: "Reset to default",
  done: "Done",
  close: "Close",
  about: "About this page",
  moveToMore: "Move to More",
  keepInSidebar: "Keep in sidebar",
  openInNewTab: "Open in new tab",
  values: {
    dark: "Dark",
    light: "Light",
    system: "System",
    compact: "Compact",
    normal: "Normal",
    spacious: "Spacious",
    "90": "Smaller",
    "95": "Small",
    "100": "Default",
    "105": "Large",
    "110": "Larger",
    "15": "S",
    "16": "M",
    "17": "L",
    "18": "XL",
    conservative: "Square",
    rounded: "Rounded",
    playful: "Round",
    neutral: "Neutral",
    brand: "Brand",
    accent: "Accent",
    soft: "Soft",
    solid: "Solid",
  },
};

export const appShellLabelsHu: AppShellLabels = {
  nav: "Fő menü",
  help: "Súgó",
  feedback: "Visszajelzés",
  changelog: "Újdonságok",
  docs: "Dokumentáció",
  search: "Keresés",
  notifications: "Értesítések",
  noNotifications: "Nincs új értesítés.",
  settings: "Beállítások",
  account: "Fiók",
  security: "Biztonság",
  workspaceSettings: "Munkaterület",
  plans: "Csomagok és számlázás",
  signOut: "Kijelentkezés",
  more: "Továbbiak",
  newWorkspace: "Új munkaterület",
  appearance: "Megjelenés",
  theme: "Téma",
  density: "Sűrűség",
  scaling: "Szövegméret",
  mobileSize: "Szövegméret telefonon",
  border: "Sarkok",
  tint: "Kijelölés színe",
  emphasis: "Kijelölés stílusa",
  accent: "Kiemelőszín",
  pages: "Oldalak",
  workspaces: "Munkaterületek",
  newTag: "Új",
  customize: "Oldalsáv testreszabása",
  sidebar: "Oldalsáv",
  phoneTabs: "Telefonos fülek",
  tabBar: "Alsó sáv",
  swapTab: "{name} helyett",
  addTab: "Válassz egy oldalt",
  alwaysShown: "Mindig látszik",
  resetNav: "Alaphelyzet",
  done: "Kész",
  close: "Bezárás",
  about: "Erről az oldalról",
  moveToMore: "Áthelyezés a Továbbiak alá",
  keepInSidebar: "Maradjon az oldalsávban",
  openInNewTab: "Megnyitás új lapon",
  values: {
    dark: "Sötét",
    light: "Világos",
    system: "Rendszer",
    compact: "Tömör",
    normal: "Normál",
    spacious: "Tágas",
    "90": "Kisebb",
    "95": "Kicsi",
    "100": "Alap",
    "105": "Nagy",
    "110": "Nagyobb",
    "15": "S",
    "16": "M",
    "17": "L",
    "18": "XL",
    conservative: "Szögletes",
    rounded: "Lekerekített",
    playful: "Kerek",
    neutral: "Semleges",
    brand: "Márkaszín",
    accent: "Kiemelőszín",
    soft: "Halvány",
    solid: "Telt",
  },
};
