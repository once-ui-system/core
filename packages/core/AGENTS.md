# @once-ui-system/core — agent harness

For writing Once UI code. Paths are relative to this file (in an app: `node_modules/@once-ui-system/core/`). Every file you read is re-sent on every later turn, so:

1. **Read every file you need in one step, listing no folders: the paths are below.** That is one bundle from the table, `ai/components/<Name>.md` for each component it lacks (the last column names what other screens use; `ai/index.md` lists every component), and the project files you will change (in a Next.js app at least `src/app/layout.tsx`).
2. **Read one bundle, never two.** It is complete: rules, props, types, gotchas, quality bar, gold example. Never open `ai/tooling/`: it is for tools.
3. **Write every file in your final reply**, including any you described earlier.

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
| `ai/bundles/editor.md` | Editor shell | SplitView, Scrubber, ToggleButton, Media, MediaVideoPlayer | Drawer, SegmentedControl, ProgressBar |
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
- **Designed, not stock.** One idea carries the screen; the brand is identity (Logo, Mascot colour, Nav tone), not a fill on every button. A product's landing page starts from its world: `ai/bundles/marketing-hero.md`.

Phone apps: `@once-ui-system/native` has its own harness (`node_modules/@once-ui-system/native/AGENTS.md`). `npx once-ui-init-agent` points an app's AGENTS.md, CLAUDE.md and Cursor rules here.
