# @once-ui-system/core — agent harness

**Read in one step, by path, no folder listings:** `ai/bundles/<task>.md` (one, from the table) + `ai/components/<Name>.md` (each component it lacks) + the project files you will change. Never `ai/tooling/`. Then write every file in your final reply, each under its path.

Paths are relative to this file (in an app: `node_modules/@once-ui-system/core/`). Every file you read is re-sent on every later turn: one bundle, never two (it is complete: rules, props, types, gotchas, quality bar, gold example); the last column names the slices other screens use, and `ai/index.md` lists every component. In a Next.js app read at least `src/app/layout.tsx`. Write every file you import, including any you described earlier.

<!-- tasks:start -->
| Bundle | For | Adds | Other screens use |
|---|---|---|---|
| `ai/bundles/marketing-hero.md` | Marketing hero | Background, RevealFx, LetterFx, LogoCloud, Line, StyleScope | SegmentedControl, AccordionGroup, Drawer |
| `ai/bundles/pricing.md` | Pricing page | Background, MatrixFx, BlobFx, RevealFx, CountFx, SegmentedControl, Table, AccordionGroup | StyleScope, LogoCloud, Drawer |
| `ai/bundles/settings.md` | Settings page | Tabs, TabList, Tab, TabPanel, Form, Select, Setting, Tooltip, Switch, Slider, NumberInput, Checkbox, MediaUpload, Table, NavItem | SegmentedControl, Textarea |
| `ai/bundles/dashboard.md` | Analytics dashboard | Background, CountFx, StatusIndicator, Table, SegmentedControl, LineChart, BarChart, ChartHeader, RevealFx, Line, Sidebar, SidebarTrigger, NavItem | Select, Drawer |
| `ai/bundles/chat.md` | Chat UI | ChatMessageList, ChatMessage, ChatComposer, TypingIndicator, ConversationItem, SplitView, EmojiPicker, Fade, Kbd, User, Line, Mascot, WorkingIndicator | CodeBlock, Drawer, SegmentedControl, Setting, Switch |
| `ai/bundles/auth.md` | Auth flow | OTPInput, Media, SmartLink, Line | Checkbox |
| `ai/bundles/roadmap.md` | Product roadmap | Card, StatusIndicator, User, Scroller | Select, Drawer |
| `ai/bundles/list-page.md` | List / table page | SegmentedControl, Select, Table, Dropdown, Option, Map, MapMarkers, MapPin, MapPopup | Breadcrumbs, Timeline, Drawer |
| `ai/bundles/editor.md` | Editor shell | SplitView, Scrubber, ScrubberWaveform, ToggleButton, Media, MediaVideoPlayer, Drawer | SegmentedControl, ProgressBar |
| `ai/bundles/docs-page.md` | Docs or blog article | Breadcrumbs, HeadingNav, MdxHeading, CodeBlock | Drawer |
| `ai/bundles/app-shell.md` | App shell | SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger, WorkspaceSwitcher, Nav, NavGroup, NavItem, TabBar, TabBarItem, TabBarSidebarTrigger, Breadcrumbs, Kbar, Dropdown, Option, Line | Table, SegmentedControl, Select, Switch, Setting, StatTile |
| `ai/bundles/map-app.md` | Map app | Map, MapMarkers, MapPin, MapPopup, MapCircle, Card, SegmentedControl, Timeline, Drawer | Select |
| `ai/bundles/page.md` | Any other page, and the index of every component | Textarea, Switch, SegmentedControl, Select, Checkbox, Card, ProgressBar, Drawer | |
<!-- tasks:end -->

No row fits? `ai/bundles/page.md`. A new signed-in app starts from the starter in `ai/starters/app/` (frame, theme, providers): its `README.md` says how to copy it. Validate with `npx once-ui-validate-ai-code <file.tsx>`.

## Build it to ship, even when the brief doesn't ask

- **Use what ships.** A brand mark is `Logo`, an assistant `Mascot`, uploads `MediaUpload` or `ChatComposer attach`, places `Map`, history `Timeline`. Check `ai/index.md` before writing a component of your own.
- **Backend-ready.** A `lib/` layer of typed async functions over mock data with a short delay; screens never touch the mock array.
- **Every state.** Loading (Skeleton), empty, error (Feedback with Retry), filled. Writes are optimistic and roll back with a danger toast.
- **House look first, then designed screens.** Before any screen, set one look on the root `ThemeProvider` (never per page): `neutralSeed` a mid grey leaning to one hue (`"#6b7389"` slate), one `brandSeed`, `solid: "inverse"`, its own `--font-heading`; the tint shows in dark mode, light stays near white. Colour only: control sizes stay. One idea carries the screen; a landing page starts from its world: `ai/bundles/marketing-hero.md`.

Phone apps: `@once-ui-system/native` has its own harness (`node_modules/@once-ui-system/native/AGENTS.md`). `npx once-ui-init-agent` points an app's AGENTS.md, CLAUDE.md and Cursor rules here.
