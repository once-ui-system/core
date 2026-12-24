# Moving an existing app to Once UI (from shadcn/ui or Tailwind)

For an app that already works on shadcn/ui, Tailwind CSS or another component kit. Don't rewrite it in one pass. Once UI runs next to Tailwind v4, so move one screen at a time and keep the app building between steps. Read this file, then `AGENTS.md`'s bundle for the screen you are moving. The same guide for people: https://docs.once-ui.com/adopting

Everything on npm is MIT and free: core, blocks (AppShell, AuthFlow, settings, billing, landing sections), fx, native, cli. Once UI Pro (once-ui.com) is only for its Pro effects, Brand Kit generation, Film and Stack. A migration needs none of it.

## Order

1. **Baseline.** Screenshot every route (desktop and 390 px, light and dark) before you change anything. Delete the `components/ui` files nothing imports.
2. **Install next to Tailwind.** `npm install @once-ui-system/core @once-ui-system/blocks`. Import `@once-ui-system/core/css/styles.css` and `tokens.css` in the root layout before your own CSS, add `once-ui.config` and the providers as `starters/app/` does (`ThemeInit`, `LayoutProvider` from `/next`, `ThemeProvider`, `DataThemeProvider`, `ToastProvider`, `IconProvider`). In the stylesheet that imports Tailwind, put `@import "@once-ui-system/core/tailwind.css";` **above** `@import "tailwindcss";`.
3. **Brand into the config, not into new variables.** `--primary` → `style.brand: "custom", brandSeed`; a second colour → `accent: "custom", accentSeed`; `--background`/`--card` → `pageBackground`/`surfaceBackground`; `--radius` → `style.border` (`rounded | playful | conservative`); `next/font` families → `fonts.heading | body | label | code`; starting theme → `defaultTheme`.
4. **Providers.** next-themes or a hand-written theme script → `ThemeInit` + `ThemeProvider`. sonner → `ToastProvider`; `toast("Saved")` → `useToast().addToast({ tone: "success", message: "Saved" })`. lucide icons → register them with `IconProvider`, or use the shipped icons. Carry a saved theme key across once.
5. **Components**, most imported first (usually Button), deleting each shadcn file when nothing imports it. Table below.
6. **Frame.** Sidebar, phone tab bar, account menu and sign-in screens → `AppShell` from one `app.json` and `AuthFlow` (both `@once-ui-system/blocks`), or `Sidebar` + `TabBar` for an unusual frame. Keep the app's own auth logic and route guards.
7. **Screens.** Read the bundle per screen (`dashboard`, `list-page`, `settings`, `auth`, `pricing`, `marketing-hero`). Layout `div`s → `Column`/`Row`/`Grid` props; text → `Heading`/`Text` with `textVariant`.
8. **Keep identity surfaces.** Artwork and the one or two surfaces that carry the brand (an illustrated hero, a document view) may stay custom CSS, in classes named for what they draw.
9. **Clean up** when nothing imports them: `shadcn`, `components.json`, Radix/Base UI, `class-variance-authority`, `clsx`/`cn`, `tailwind-merge`, `tw-animate-css`, sonner, next-themes. Build, then compare with the baseline.

## Traps

- **Breakpoints point the other way.** Once UI `s`/`m`/`l` are max-width (768/1024/1440 px); Tailwind `sm:`/`md:`/`lg:` are min-width. `flex-col md:flex-row` → `<Row s={{ direction: "column" }}>`.
- **`dark:` needs no change.** With the adapter, `dark:` and `light:` follow Once UI's `data-theme`.
- **Four Tailwind classes change meaning** under the adapter: `rounded-xs`, `rounded-xl`, `shadow-xs`, `shadow-xl` take Once UI's values.
- **Card is interactive only.** A static shadcn `Card` is `<Column background="surface" border radius="l" padding="24">`.
- **Label is a prop.** `<Label>` + `<Input>` → `<Input label="Email" />`. Errors go on the field (`errorMessage`), not in a separate paragraph.
- **Bare numbers are px** on size props: `width={20}` is 20 px. Write rem as a string.
- **No hand-drawn charts.** Recharts or SVG bars → `@once-ui-system/core/data`.

## Component map

| shadcn/ui | Once UI |
|---|---|
| Button | Button; IconButton for an icon alone |
| Input + Label | Input `label` |
| Textarea | Textarea |
| Form (react-hook-form) | Form, `useForm`, SubmitButton |
| Select | Select |
| Checkbox, Switch, RadioGroup, Slider | Checkbox, Switch, RadioGroup, Slider |
| ToggleGroup, Tabs as a filter | SegmentedControl |
| Tabs | Tabs > TabList > Tab, TabPanel |
| Dialog | Dialog |
| AlertDialog | ConfirmButton, or Dialog |
| Sheet, Drawer | Drawer |
| DropdownMenu, ContextMenu | Dropdown + Option (`openOn="contextmenu"`) |
| Popover, HoverCard | HoverCard, or Dropdown |
| Tooltip | Tooltip |
| Command | Kbar |
| Sonner | ToastProvider + `useToast().addToast` |
| Card (static) | Column surface recipe; Card only with `href`/`onClick` |
| Badge | Tag; StatusIndicator for a dot |
| Table, DataTable | Table |
| Accordion, Collapsible | AccordionGroup, Accordion |
| Avatar | Avatar |
| Separator | Line |
| Skeleton, Progress | Skeleton, ProgressBar |
| Breadcrumb, Pagination | Breadcrumbs, Pagination |
| Calendar, DatePicker | DatePicker |
| InputOTP | OTPInput |
| Carousel, ScrollArea, Resizable | Carousel, Scroller, SplitView |
| NavigationMenu | MegaMenu (`/modules`), HeaderMenu |
| Toggle | ToggleButton |
| Kbd, Spinner, Empty | Kbd, Spinner, EmptyState |
| Chart (Recharts) | BarChart, LineChart … from `@once-ui-system/core/data` |
| Sidebar | Sidebar, or AppShell (blocks) |
| hand-built stat tile, alert, settings row, brand mark | StatTile, Feedback, Setting, Logo |
