/**
 * The component catalog: every page that documents something you render,
 * grouped by the job it does. The Components overview and the App building
 * blocks overview draw it as a tile grid (product/ComponentGallery.tsx).
 *
 * Each entry is a docs slug. The tile reads the page's title and navTag from
 * its frontmatter; `blurb` is the one line under the name, kept short so the
 * grid scans. Thumbnails are `public/images/docs/catalog/<slug>-{dark,light}.jpg`
 * (slashes become dashes), rendered from the page's first live example by
 * `scripts/render-catalog.mjs`. A page with no thumbnail yet shows its icon.
 *
 * Pages that only point at where a 2.x component went (Badge, Modal …) are
 * left out on purpose: the grid is what you can use today.
 */
export interface CatalogItem {
  slug: string;
  blurb: string;
}

export interface CatalogGroup {
  id: string;
  title: string;
  description?: string;
  /**
   * Draw the group larger: the first item across the whole row, the rest two
   * to a row. For the group that sells the system (App building blocks); its
   * thumbnails are rendered at twice the size (`size: 2` in the recipes).
   */
  featured?: boolean;
  items: CatalogItem[];
}

const i = (slug: string, blurb: string): CatalogItem => ({ slug, blurb });

/** The frame of a signed-in app. Also the first group of the full catalog. */
export const appCatalog: CatalogGroup = {
  id: "app",
  title: "App building blocks",
  description: "The whole frame of a signed-in product, from one app.json down to the bell.",
  featured: true,
  items: [
    i("apps/appShell", "Rail, workspaces, nav, tab bar, ⌘K and settings from one app.json"),
    i("apps/authFlow", "Every sign-in screen, on any auth provider"),
    i("apps/oauthConsent", "Let an assistant connect to your app over MCP"),
    i("apps/settingsBlocks", "Profile, security and organization settings"),
    i("apps/billingBlocks", "Plans, checkout, credits and invoices"),
    i("apps/sidebar", "Resizable app sidebar that folds into an icon rail"),
    i("apps/tabBar", "Phone bottom navigation with a More sheet"),
    i("apps/workspaceSwitcher", "Switch workspaces, orgs or sites"),
    i("apps/notificationCenter", "A bell and a panel of notifications"),
  ],
};

/** Larger modules for whole product surfaces. */
export const moduleCatalog: CatalogGroup = {
  id: "modules",
  title: "Product modules",
  description: "Whole surfaces: chat, a canvas, a map, a calendar, an editor.",
  items: [
    i("modules/chat", "Bubbles, a following message list and a composer"),
    i("modules/workspace", "The panel beside an assistant's conversation"),
    i("modules/ai", "Loaders, working lines and voice for AI products"),
    i("modules/kbar", "Command palette"),
    i("modules/calendar", "Month, week and day scheduling"),
    i("modules/canvas", "An infinite canvas for editors"),
    i("modules/map", "Interactive map on free tiles, themed"),
    i("modules/scene", "A themed 3D viewport on three.js"),
    i("modules/richTextEditor", "Rich text with a toolbar and Markdown shortcuts"),
    i("modules/mediaLibrary", "Folders, upload and pick, on any storage"),
    i("modules/mediaUpload", "Drag-and-drop image upload"),
    i("modules/codeBlock", "Highlighted code with copy and previews"),
    i("modules/megaMenu", "Header navigation with rich dropdowns"),
    i("modules/headingNav", "On-this-page table of contents"),
    i("modules/social", "Animated reactions for posts and chat"),
    i("modules/runtimeCatalog", "Render interfaces an agent sends at runtime"),
  ],
};

export const catalog: CatalogGroup[] = [
  appCatalog,
  moduleCatalog,
  {
    id: "layout",
    title: "Layout",
    description: "The primitives, and the containers built from them.",
    items: [
      i("components/flex", "The layout primitive"),
      i("components/grid", "Responsive columns, or masonry"),
      i("components/splitView", "Two resizable panes"),
      i("components/line", "A rule, horizontal or vertical"),
      i("components/mask", "Reveal content through a shape"),
    ],
  },
  {
    id: "surfaces",
    title: "Surfaces",
    description: "Things that hold other things.",
    items: [
      i("components/card", "A surface you can select or click"),
      i("components/background", "Gradients, dots, grids and lines"),
      i("components/liquidGlass", "Liquid glass over live content"),
      i("components/fade", "An edge that dissolves"),
      i("components/banner", "A full-width announcement strip"),
      i("components/book", "A 3D cover with a spine"),
      i("components/emptyState", "What shows before there is anything"),
      i("components/pageSections", "Twelve landing sections, one tag each"),
      i("components/familyFooter", "One footer for a product family"),
      i("components/newsletterBlocks", "Signup card and consent"),
    ],
  },
  {
    id: "content",
    title: "Content",
    items: [
      i("components/heading", "Headings on the type scale"),
      i("components/text", "Everything else on the type scale"),
      i("components/blockquote", "A pulled quote"),
      i("components/inlineCode", "Code inside a sentence"),
      i("components/kbd", "A key or a shortcut"),
      i("components/List", "Ordered and unordered lists"),
      i("components/table", "Sortable, filterable, selectable rows"),
      i("components/timeline", "Events in order"),
      i("components/statTile", "One key figure and its change"),
      i("components/fileTree", "Keyboard-navigable files and folders"),
      i("components/media", "Images and video"),
      i("components/mediaPlayers", "Audio and video with real controls"),
      i("components/photoViewer", "Full-screen photos with swipe and zoom"),
      i("components/compareImage", "Two images under a divider"),
      i("components/logo", "A brand mark"),
      i("components/logoCloud", "A grid of logos"),
      i("components/ogCard", "A link as its own preview"),
      i("components/schematic", "A process diagram from data"),
      i("components/annunciator", "Alarms to acknowledge"),
    ],
  },
  {
    id: "navigation",
    title: "Navigation and actions",
    items: [
      i("components/button", "The button"),
      i("components/iconButton", "An icon-only button"),
      i("components/toggleButton", "A button that stays pressed"),
      i("components/confirmButton", "Press twice or hold to confirm"),
      i("components/smartLink", "The link, routed by the framework"),
      i("components/segmentedControl", "One choice from a small set"),
      i("components/tabs", "Tabs and their panels"),
      i("components/pageTabs", "Tabs that are links"),
      i("components/breadcrumbs", "Where this page sits"),
      i("components/pagination", "Page through a long list"),
      i("components/dropdown", "A trigger and its menu"),
      i("components/option", "A row in a menu"),
      i("components/nav", "The rows a sidebar is made of"),
      i("components/headerMenu", "A landing header's phone menu"),
      i("components/navIcon", "The animated hamburger"),
      i("components/scrollToTop", "Back to the top"),
      i("components/accordion", "Show and hide a section"),
      i("components/accordionGroup", "Several accordions as one"),
      i("components/arrow", "An arrow that grows on hover"),
    ],
  },
  {
    id: "overlays",
    title: "Overlays",
    items: [
      i("components/dialog", "A modal, stackable, or a sheet"),
      i("components/drawer", "A panel from any edge"),
      i("components/tooltip", "A label on hover"),
      i("components/hoverCard", "A preview on hover"),
      i("components/toast", "Transient confirmation"),
      i("components/emojiPicker", "Pick an emoji"),
    ],
  },
  {
    id: "forms",
    title: "Form controls",
    items: [
      i("form-controls/input", "Text, email and password"),
      i("form-controls/textarea", "Longer text"),
      i("form-controls/numberInput", "Numbers with steppers"),
      i("form-controls/otpInput", "One box per digit"),
      i("form-controls/select", "Pick from a list, with search"),
      i("form-controls/combobox", "A field with suggestions"),
      i("form-controls/tagInput", "A list of values as tags"),
      i("form-controls/checkbox", "On, off or mixed"),
      i("form-controls/radioGroup", "One choice from a set"),
      i("form-controls/radioButton", "A single radio"),
      i("form-controls/switch", "A toggle"),
      i("components/slider", "A value, or a range"),
      i("form-controls/dateInput", "A date field with a calendar"),
      i("form-controls/datePicker", "A calendar for dates and ranges"),
      i("form-controls/colorPicker", "A colour picker"),
      i("form-controls/colorInput", "A colour field"),
      i("form-controls/colorButton", "A colour swatch trigger"),
      i("form-controls/form", "Fields laid out as one form"),
      i("form-controls/field", "Label, hint and error around a control"),
      i("form-controls/fieldset", "A titled section of a form"),
      i("form-controls/formErrorSummary", "Every error after a submit"),
      i("form-controls/submitButton", "A button that waits for the form"),
      i("components/setting", "A labelled settings row"),
    ],
  },
  {
    id: "feedback",
    title: "Status and feedback",
    items: [
      i("components/spinner", "Working, duration unknown"),
      i("components/skeleton", "Content that has not arrived"),
      i("components/progressBar", "Working, duration known"),
      i("components/logoLoader", "A splash drawn from your logo"),
      i("components/statusIndicator", "A state dot, or a live pulse"),
      i("components/tag", "A label, an announcement or a toggle"),
      i("components/feedback", "An inline message with a severity"),
    ],
  },
  {
    id: "identity",
    title: "People",
    items: [
      i("components/avatar", "A person"),
      i("components/avatarGroup", "Several people"),
      i("components/user", "Avatar, name and detail, with a menu"),
      i("components/peerCursor", "Collaborators' pointers"),
      i("components/icon", "Our own icon set"),
      i("components/mascotPanel", "Design a mascot"),
    ],
  },
  {
    id: "scrolling",
    title: "Scrolling and lists",
    items: [
      i("components/scroller", "A strip with arrows, a track, or auto"),
      i("components/carousel", "One item at a time"),
      i("components/sortable", "Reorder by mouse, touch or keyboard"),
      i("components/infiniteScroll", "Load more on the way down"),
      i("components/pullToRefresh", "Pull down to reload on phones"),
      i("components/scrollLock", "Freeze the page behind an overlay"),
    ],
  },
  {
    id: "motion",
    title: "Motion",
    items: [
      i("components/animation", "The animation primitive"),
      i("components/scrubber", "A playhead over time"),
      i("effects/revealFx", "Enter on scroll"),
      i("effects/countFx", "Numbers that roll"),
      i("effects/typeFx", "Type, delete or fade words"),
      i("effects/letterFx", "Letters that scramble in"),
      i("effects/shineFx", "A shine across text"),
      i("effects/tiltFx", "A 3D tilt under the pointer"),
      i("effects/flipFx", "A card that flips"),
      i("effects/countdownFx", "A countdown on wheels"),
      i("effects/celebrationFx", "Confetti and fireworks"),
    ],
  },
  {
    id: "effects",
    title: "Ambient effects",
    items: [
      i("effects/effect", "One slot for any ambient effect"),
      i("effects/gradientFx", "Drifting colour under grain"),
      i("effects/blobFx", "A living blob gradient"),
      i("effects/matrixFx", "A dot matrix reveal"),
      i("effects/particleFx", "Drifting particles"),
      i("effects/glitchFx", "A glitch over anything"),
      i("effects/holoFx", "A holographic sheen"),
      i("effects/weatherFx", "Rain, snow and leaves"),
    ],
  },
  {
    id: "data",
    title: "Charts and data",
    items: [
      i("data/lineChart", "Change over time"),
      i("data/barChart", "Compare categories"),
      i("data/lineBarChart", "A line and bars on one axis"),
      i("data/pieChart", "Parts of a whole"),
      i("data/sparkline", "A tiny inline trend"),
      i("data/treemap", "Tiles sized by value"),
      i("data/heatmap", "Rows by columns in one hue"),
      i("data/divergingBars", "Gains right, losses left"),
      i("data/breakdownList", "Ranked rows with share bars"),
      i("data/radialGauge", "A circular gauge"),
      i("data/linearGauge", "A horizontal gauge"),
    ],
  },
  {
    id: "theming",
    title: "Theming",
    items: [
      i("components/themeSwitcher", "Light, dark, system"),
      i("components/stylePanel", "The full customization surface"),
      i("components/styleOverlay", "The panel in a floating shell"),
    ],
  },
  {
    id: "behaviour",
    title: "Behaviour",
    description: "No UI of their own.",
    items: [
      i("components/focusTrap", "Keep focus inside an overlay"),
      i("components/visuallyHidden", "For screen readers only"),
    ],
  },
];

/** File stem of a slug's thumbnails. */
export const thumbStem = (slug: string) => slug.replace(/\//g, "-");
