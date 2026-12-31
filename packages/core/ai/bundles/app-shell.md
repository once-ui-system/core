# App shell

Signed-in frame: core's Sidebar, WorkspaceSwitcher on top, flat nav split by lines, account at the foot, icon rail, phone drawer or TabBar

This file is complete: the rules, the props, mixins and types of every component below, their gotchas, the quality bar and a gold example. It is the one bundle you read: a second one doubles what every later turn re-sends. For a component it lacks, read `ai/components/<Name>.md`, in the same step as this file; the other screens of such an app usually need `Table`, `SegmentedControl`, `Select`, `Switch`, `Setting` and `StatTile`. Never open `ai/tooling/`. Put every file you write in your final reply.

## Rules

### Layout

| Write | Never write |
|-------|-------------|
| `<Column gap="16">` | `<Flex direction="column">` |
| `<Row gap="16">` | `<Flex direction="row">`, or `<Flex>` with no direction |
| `fill` / `fit` | `fillWidth fillHeight` / `fitWidth fitHeight` |
| `center` | `horizontal="center" vertical="center"` |
| `maxWidth="l"` | `fillWidth maxWidth="l"` |
| `fillWidth` | `fillWidth minWidth={0}` |
| `width="20rem"`, `height="11rem"`, `maxWidth="40rem"`; `width={32}` is 32 px | `width={20}`, `height={11}`, `maxWidth={40}` for rem (2.x): a bare number is px, so a 20 px pane, an 11 px photo |
| `border` | `border="neutral-alpha-weak"` |
| `<Logo wordmark={{ light, dark }} />` | a `<Logo showIn="dark">` and a `<Logo showIn="light">` |
| `<Column paddingX="8"><Text>…</Text></Column>` | `paddingX` on a `Text`: Text and Heading take no padding |
| `<Grid columns="2">` of `<Column vertical="center">` cells | `vertical="center"` on a `Grid`: Grid has no `vertical`, `horizontal` or `center` |
| `<Skeleton shape="line" size="s" />`, `height="48"` | `height="s"` or `height="3"` on a `Skeleton` (not a token) |

- Units: a number on any size, spacing or offset prop is the **token scale** (`16` = `"16"` = 1rem, scaled by `data-scaling`); any CSS length string passes through (`"320px"` never scales, `"50%"`, `"100dvh"`). `Mask`/`Background` percentages are strings (`x="50%"`)
- App-wide control size: `density: "compact" | "normal" | "spacious"` in the config `style`, not `size="s"` on every Button; `size` only where one control differs
- `Flex` only when direction changes at breakpoints: `<Row s={{ direction: "column" }}>`
- Subtree theme: `theme`, `themeBorder`, `themeSolid`, `themeSurface` on Flex/Row/Column/Grid and components built on them — not raw `data-theme`/`data-border`/`data-solid` (`Button`/`IconButton` have no typed prop: keep `data-border="rounded"`)
- App theme in `once-ui.config` `style`: `defaultTheme: "light"` starts light and lets the visitor switch (`theme: "light"` forces it). Exact brand colour: `brand: "custom", brandSeed: "#hex"` (step 500, every brand solid); show it on the current page with `<Nav tone="brand">`. `brandScale` only for a full brand book, 100 darkest to 1200 lightest. Page/card colour: `pageBackground`/`surfaceBackground`, not overrides of semantic CSS variables
- Page skeleton: `Column as="main" fillWidth horizontal="center"` → content `Column maxWidth="l"` → sections. Gaps: `"104"` between sections, `"24"`–`"40"` inside
- Responsive: breakpoint props `xl l m s xs` — never media queries for layout


### Surfaces

Static panel (pricing tiers, stats, settings sections): `<Column background="surface" border radius="l" padding="24" gap="16">`

- Bare `border`/`borderTop` is the default border; name a colour only to deviate: `border="brand-alpha-medium"`
- `Card` = interactive only (`href` or `onClick`); static panels are the Column recipe
- Colours: `{tone}-{weight}` or `{tone}-alpha-{weight}`; any step with a slash on background/solid/border: `brand/12`, `brand-strong/40`; `background="gradient"` (or `gradient/16`) is brand to accent; also `surface | overlay | page | transparent`. Never a `--my-colour` variable, never hex/rgb — inline SVG `fill`/`stroke` included (`currentColor` or `var(--brand-solid-strong)`). Hex only in seeds (`brandSeed`, `pageBackground`, a Mascot's `color`) and in artwork, in classes named for what they draw, in one sheet scoped under the page class
- Same-shaped records: one surface with divided rows (`borderTop={i > 0}`) or a `Table` (row link: a link in a `cell`, not `onRowClick`); never a card per row
- One raised `surface` for content on `page`; sections inside are spacing + `borderTop`, not grey cards
- Alerts: `Feedback`, never a hand-built `role="alert"` box. Critical outranks status: `Feedback tone="danger"` or `Tag prefixIcon`; urgent is `danger`/`warning`, never `info`
- Charts: `@once-ui-system/core/data` (`LineChart`, `BarChart`…), never hand-drawn SVG; `height="16rem"` (a string), series `color: "brand"`
- Brand mark: `<Logo text="Name" monogram />`, never `Icon` + `Text`


### Typography

- Hero `display-strong-l`/`-xl`; section titles `display-strong-xs`/`-s`, not `heading-*`
- Eyebrow: `<Text textVariant="label-default-s" onBackground="brand-medium">`
- Text on layout: `textVariant` + `onBackground` on Row/Column instead of nesting Text
- App text a user must read (metadata, cells): `body-default-s` minimum, never `xs` `neutral-weak`


### Components

| Need | Use |
|------|-----|
| Image / link | `Media` / `SmartLink` or `Button href` |
| Status dot / loading | `StatusIndicator` / `Spinner`, `Skeleton` |
| Scroll fade | `Fade` as edge strip, not wrapper |
| Icons | `IconName` (the IconName type below) only |
| Logos grid | `LogoCloud` with `columns` set |
| Tabs | `Tabs` > `TabList` > `Tab`, `TabPanel` (`orientation="vertical"` for a settings nav) |
| Pick one of a few | Form value with a label (timezone, role): `Select`. Toolbar view control (sort, filter, export): `Dropdown` with `Option`s and `trigger={<Button variant="secondary" suffixIcon="chevronDown">Role: Admin</Button>}` naming the current choice (long list: `Select size="xxs" searchable` with a `label`). Two to four choices always shown: `SegmentedControl` |
| Mobile nav, side sheet | `Drawer`, not a hand-made overlay |
| Page trail | `Breadcrumbs items={[...]}` |
| Keyboard shortcut | `useHotkeys("mod+k", fn)` + `Kbd keys="mod+k" label="Search"` + `aria-keyshortcuts` |
| Screen-reader text, skip link | `VisuallyHidden` (`<VisuallyHidden as="a" href="#main" focusable>`) |
| Native attributes | Every component takes its element's own: `aria-*`, `id`, `role`, `onClick`; `type` on `Button`; `value`, `onChange`, `type` on `Input` |
| Multi-part component | List prop (`items`, `columns`, `options`) for same-shaped data, else named parts (`SortableItem`); never `Sortable.Item` |


### Imports

Most things come from the package root. These do not — each component says where it
comes from when it is not the root:

| Import | From |
|--------|------|
| `LayoutProvider` in a **Next.js** app; `createOgFetchRoute`, `createOgProxyRoute` | `@once-ui-system/core/next` |
| `defineConfig`, `OnceUIConfig` in `once-ui.config` | `@once-ui-system/core/config` (also on the root) |

Naming one of these from the root does not resolve — except `defineConfig`
(on both) and `LayoutProvider`, which resolves and then silently renders plain
`<a>` and `<img>` in a Next.js app. `IconName` is a real union, so an unregistered icon
name is a type error — take names (the IconName type below). A theme toggle's
icons are `light` and `dark` (no `sun`, `moon`); a clock is `time`. Brand marks
are not in the set: an app registers them by augmenting `IconLibraryOverrides`.


### Types — the common type errors

Every type a prop names is defined in the slice's (or bundle's) `types`.

- Responsive `xl`/`l`/`m`/`s`/`xs` props exist only on `Flex`, `Row`, `Column` and `Grid`; `Text` and `Heading` take only `s={{ hide: true }}`. Leaves (`Button`, fields and controls, `Text`, `Heading`, `Icon`, `Avatar`, `Kbd`…) take only margins, `flex`, `fillWidth`, `position` and offsets, `className` and `style`: padding, background, border, radius, sizes and breakpoints go on a wrapper Row or Column.
- `vertical`/`horizontal` (Flex, Row, Column; not Grid): `start | center | end | between | around | even | stretch`, and `vertical="baseline"` for text on one baseline.
- Spacing (`gap`, `padding`, …) takes the SpacingToken values below: `"4"`, `"8"`, `"12"`, `"16"`, `"20"`, `"24"`, `"32"`, `"40"`… — no `"6"` or `"10"`.
- `as` on `Flex`/`Row`/`Column`/`Grid` types the element: `<Column as="form" onSubmit={…}>`, `<Row as="button" type="submit">`; `as="ul"`/`"ol"` drops bullets, `as="button"` the button chrome. Other components take no `as`.
- `Row`, `Column` and `Grid` have no `span`: a child spanning grid columns uses `style={{ gridColumn: "span 2" }}`.
- `variant` is appearance (Button: `primary | secondary | tertiary | ghost | link`), `tone` the palette (`brand | accent | neutral | info | success | warning | danger`) on Button, IconButton, Tag, Feedback, Toast and `addToast`. Text/Heading take `textVariant`. Badge and Chip are `Tag` (`variant="announce"`; `selected`/`onRemove` make a toggle).
- `Checkbox`, `Switch` and `RadioButton` take `checked` + `onCheckedChange(checked)`; `onChange` is their input's native event.


### Defaults — omit these

`position="relative"`, `direction` on Row/Column, `variant="primary"` on Button, `size="m"`, `fillWidth` beside `maxWidth`, `minWidth={0}` beside `fillWidth`, a border colour that restates the default.


### Before building

Design intent unclear? Ask: content style, layout width, colour approach, decoration level, imagery. Default: restrained, centred `maxWidth="m"`, one brand accent, one subtle gradient, no placeholder images.

An app sets the theme first: `brand` or `brandSeed`, `neutral`, `solid: "color"`, a `--font-heading` family; no ambient decoration.

## Components

`?` optional, `= x` default, `- a, b?: T` two props of type `T`. Mixins add the props listed under Mixins; a component without a Mixins line takes all six layout mixins (CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps).

### Column
Use instead of Flex with direction="column".

### Row
Use instead of Flex with direction="row".

### Heading
Mixins: CommonProps, LeafProps, TextProps.
- wrap?: CSSProperties["textWrap"] = balance
- opacity?: Opacity

### Text
Mixins: CommonProps, LeafProps, TextProps.
- opacity?: Opacity

### SidebarProvider
- children?: ReactNode
- defaultWidth?: number = 256
- width?: number
- onWidthChange?: (width: number) => void
- defaultCollapsed?: boolean = false
- collapsed?: boolean
- onCollapsedChange?: (collapsed: boolean) => void
- minWidth?: number = 200
- maxWidth?: number = 400
- persist?: string
- shortcut?: string | false = mod+b
- mobileBelow?: "xs" | "s" | "m" | "l" | false = s

### Sidebar
- collapsible?: SidebarCollapsible
- resizable, expandOnHover, defaultCollapsed, collapsed?: boolean
- railWidth, defaultWidth, width, minWidth, maxWidth?: number
- labels?: { resize?: string; menu?: string }
- mobileSide?: "left" | "bottom"
- mobileSize?: "s" | "m" | "l" | "full"
- onWidthChange?: (width: number) => void
- onCollapsedChange?: (collapsed: boolean) => void
- persist?: string
- shortcut?: string | false
- mobileBelow?: "xs" | "s" | "m" | "l" | false

### SidebarHeader

### SidebarContent

### SidebarFooter

### SidebarTrigger
- icon?: IconName
- tooltip?: ReactNode
- size?: React.ComponentProps<typeof IconButton>["size"]
- variant?: React.ComponentProps<typeof IconButton>["variant"] = tertiary
- className?: string
- style?: React.CSSProperties
- onClick?: React.MouseEventHandler<HTMLElement>
- labels?: { collapse?: string; expand?: string; menu?: string }

### WorkspaceSwitcher
- items: WorkspaceSwitcherItem[]
- value, defaultValue?: string
- onValueChange?: (value: string) => void
- groups?: WorkspaceSwitcherGroup[]
- pinCurrent, counts?: boolean = true
- searchAbove?: number | false = 6
- loading, defaultOpen?: boolean = false
- onCreate?: () => void
- footer, trigger?: ReactNode
- size?: "s" | "m" = m
- mobileBelow?: "xs" | "s" | "m" | "l" | false = s
- minWidth?: number | `${number}rem` | `${number}px` = 20rem
- open?: boolean
- onOpenChange?: (open: boolean) => void
- labels?: WorkspaceSwitcherLabels

### Nav
- density?: NavDensity
- variant?: NavVariant = solid
- tone?: Tone
- rail?: boolean = true
- collapsed, expandOnHover?: boolean = false
- expandedWidth?: number | SpacingToken = 256
- groups?: NavGroups
- groupsOpenOn?: "click" | "hover"

### NavGroup
- label, children: ReactNode
- icon?: IconName
- open, indicator, renaming?: boolean
- defaultOpen, selected?: boolean = false
- onOpenChange?: (open: boolean) => void
- badge?: number | ReactNode
- display?: "accordion" | "flyout"
- openOn?: "click" | "hover"
- menu?: ReactNode
- onRename?: (name: string) => void
- renameValue?: string
- onRenamingChange?: (renaming: boolean) => void

### NavItem
Extends ToggleButton.
Mixins: LeafProps.
- label: ReactNode
- icon?: IconName
- prefix, suffix, menu?: ReactNode
- badge?: number | ReactNode
- indicator, renaming?: boolean
- truncate?: boolean = true
- onRename?: (name: string) => void
- renameValue?: string
- onRenamingChange?: (renaming: boolean) => void

### ToggleButton
Mixins: LeafProps.
- label, children?: ReactNode
- selected, rounded, disabled?: boolean = false
- variant?: "ghost" | "outline" | "subtle" = ghost
- tone?: Tone
- size?: TShirtSizes
- radius?: RadiusSize
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- horizontal?: "start" | "center" | "end" | "between" = center
- weight?: "default" | "strong" = default
- truncate?: boolean
- prefixIcon, suffixIcon?: IconName
- href?: string

### TabBar
- aria-label: string
- showBelow?: TabBarBreakpoint | false = s
- spacer?: boolean = true
- variant?: "docked" | "floating" | "glass" = docked
- collapseOnScroll?: "none" | "shrink" | "hide" = hideOnScroll ? "hide" : "none"
- hideOnScroll?: boolean = false
- children: ReactNode

### TabBarItem
- href, className?: string
- onClick?: (event: React.MouseEvent<HTMLElement>) => void
- icon: IconName
- label: ReactNode
- selected?: boolean = false
- badge?: number | boolean
- style?: React.CSSProperties
- aria-haspopup?: "dialog" | "menu"
- aria-expanded?: boolean

### TabBarSidebarTrigger
- label?: ReactNode
- icon?: IconName
- style?: React.CSSProperties
- className?: string
- aria-expanded, selected?: boolean
- aria-haspopup?: "dialog" | "menu"
- badge?: number | boolean

### Breadcrumbs
- items: BreadcrumbItem[]
- separator?: ReactNode = <Icon name="chevronRight" size="xs" className={dirStyles.mirror} />
- maxItems?: number
- aria-label?: string

### Kbar
- items: KbarItem[]
- children?: React.ReactNode
- size?: TShirtSizes
- placeholder?: string
- filter?: KbarFilter
- labels?: KbarLabels
- open, tabs?: boolean
- defaultOpen?: boolean = false
- onOpenChange?: (open: boolean) => void
- anchor?: "center" | "trigger" = center
- shortcut?: boolean = true
- queryItem?: (query: string) => KbarItem | null | undefined
- preview?: (item: KbarItem) => ReactNode

### Dropdown
- fillWidth, disabled, contents, closeAfterClick, handleArrowNavigation, open, nested, disableTriggerClick, alignSelected, sheet?: boolean
- minWidth, maxWidth, minHeight?: number | CSSUnit
- placement?: Placement
- trigger: ReactNode
- children?: ReactNode
- openOn?: "click" | "hover" | "contextmenu" = click
- openDelay, closeDelay, optionsCount?: number
- selectedOption, className, dropdownId?: string
- style?: React.CSSProperties
- onSelect?: (value: string) => void
- onOpenChange?: (open: boolean) => void
- navigationLayout?: NavigationLayout
- columns?: number | string
- onFocusCapture, onBlurCapture?: React.FocusEventHandler<HTMLDivElement>

### Option
- label, prefix, suffix, description, children?: React.ReactNode
- href?: string
- value: string
- danger, selected, highlighted?: boolean
- tone?: Tone = neutral
- disabled?: boolean = false
- tabIndex?: number
- onClick?: (value: string) => void
- onLinkClick?: () => void

### Line
- vert?: boolean
- style?: React.CSSProperties

### Avatar
Mixins: LeafProps.
- size?: TShirtSizes | number | CSSUnit = m
- value, src?: string
- unoptimized, loading, empty?: boolean
- icon?: IconName
- statusIndicator?: { scheme: StatusIndicatorScheme; tone?: undefined } | { tone: Tone; scheme?: undefined }
- style?: CSSProperties = {}

### Icon
Mixins: LeafProps.
- name: IconName
- onBackground, onSolid?: `${ColorScheme}-${ColorWeight}`
- size?: TShirtSizes = m
- decorative?: boolean = true
- tooltip?: ReactNode
- tooltipPosition?: "top" | "bottom" | "left" | "right" = top
- animate?: boolean | IconMotionTrigger
- active?: boolean
- replay?: string | number
- variant?: "line" | "solid" = line
- box?: boolean | "tint" | "outline" | "solid" | "gradient"
- shape?: "square" | "circle" = square
- tone?: Tone = neutral
- background, border?: Colors | ColorAlpha

### Grid
Mixins: CommonProps, DisplayProps, GridProps, SizeProps, SpacingProps, StyleProps.
- as?: ElementType
- position?: CSSProperties["position"] = relative
- scrollbar?: "default" | "minimal" = minimal
- masonry?: boolean

### Button
Mixins: LeafProps.
- variant?: ButtonVariant = primary
- tone, hoverTone?: Tone
- size?: TShirtSizes
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- label, href, id?: string
- weight?: "default" | "strong" = strong
- rounded, iconActive?: boolean
- prefixIcon, suffixIcon?: IconName
- loading, disabled, arrowIcon?: boolean = false
- horizontal?: "start" | "center" | "end" | "between" = center
- children?: ReactNode
- hover?: ButtonHover
- pixelSize?: number = 12
- onClick?: React.MouseEventHandler<HTMLElement>

### IconButton
Mixins: LeafProps.
- icon?: IconName = refresh
- iconActive?: boolean
- id, href?: string
- size?: TShirtSizes
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- rounded, loading, disabled?: boolean = false
- tooltip, children?: ReactNode
- tooltipPosition?: "top" | "bottom" | "left" | "right" = top
- variant?: ButtonVariant = primary
- tone?: Tone
- onClick?: React.MouseEventHandler<HTMLElement>

### Input
Mixins: LeafProps.
- id: string
- label, placeholder?: string
- size?: FieldSize
- error, focusRing, glow, loading?: boolean = false
- errorMessage, description, prefix, suffix?: ReactNode
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- variant?: "default" | "ghost" = default
- characterCount?: boolean
- cursor?: undefined | "interactive"
- onValueChange?: (value: string, details?: ChangeDetails) => void
- validate?: (value: ReactNode) => ReactNode | null
- reveal, fillWidth?: boolean = true
- span?: number

### Tag
Avoid: Passing the same text as label and children — the children are dropped
- tone?: Tone
- variant?: "default" | "gradient" | "announce" | "solid" = default
- size?: TShirtSizes
- label?: string = ""
- prefixIcon, suffixIcon?: IconName
- dot, arrow, selected, interactive?: boolean
- href?: string
- effect?: boolean = variant === "announce"
- onClick?: MouseEventHandler<HTMLDivElement>
- onRemove?: () => void
- removeButtonProps?: Partial<IconButtonProps>
- as?: "div" | "span"
- children?: ReactNode

### Dialog
- open: boolean
- onClose: () => void
- title: ReactNode | string
- description, children, footer, backdrop?: ReactNode
- variant?: "center" | "sheet" = center
- base, stack?: boolean
- flush?: boolean = false
- showClose, closeOnClickaway?: boolean = true
- closeLabel?: string = Close
- onHeightChange?: (height: number) => void
- minHeight?: number

### Skeleton
- width, height, minHeight, maxHeight?: number | StaticSpacingToken | CSSUnit
- minWidth, maxWidth?: number | SpacingToken | CSSUnit
- shape?: "line" | "circle" | "block" = line
- size?: "xl" | "l" | "m" | "s" | "xs" = m
- delay?: number
- effect?: "pulse" | "generating" = pulse
- style?: React.CSSProperties
- className?: string

### VisuallyHidden
- children?: ReactNode
- focusable?: boolean = false
- className?: string
- style?: React.CSSProperties
- as?: ElementType = span

### Logo
Mixins: LeafProps.
- size?: TShirtSizes = m
- icon, wordmark?: LogoSource
- text, href, alt?: string
- monogram?: boolean | string
- symbol?: IconName
- tone?: Tone
- showIn?: "dark" | "light"
- brand?: { copy?: boolean; url?: string }

### Feedback
- tone?: Tone = info
- showIcon?: boolean = true
- icon?: IconName
- title, description, className?: string
- showCloseButton?: boolean = false
- onClose?: () => void
- style?: React.CSSProperties
- children?: ReactNode

### ThemeSwitcher
- value?: Theme
- onValueChange?: (theme: Theme) => void
- collapsed?: boolean
- direction?: "row" | "column" = row
- labels?: ThemeSwitcherLabels
- semantics?: "toggle" | "radio" = toggle
- tone?: Tone = neutral

## Hooks

- `selectNavHref`: `(pathname: string, hrefs: string[]) => string | null`
- `useSidebar`: `() => SidebarContextValue`
- `useTheme`: `() => ThemeProviderState`
- `useToast`: `() => ToastContextProps`

## Mixins

### CommonProps
- onBackground, onSolid?: Colors
- align?: CSSProperties["textAlign"]
- children?: ReactNode
- className?: string
- style?: React.CSSProperties

### DisplayProps
- inline, hide?: boolean
- pointerEvents?: "none" | "all" | "auto"
- userSelect?: UserSelect
- position?: CSSProperties["position"]
- overflow?: CSSProperties["overflow"]
- overflowX?: CSSProperties["overflowX"]
- overflowY?: CSSProperties["overflowY"]
- scrollbar?: "default" | "minimal"
- transition?: "micro-short" | "micro-medium" | "micro-long" | "macro-short" | "macro-medium" | "macro-long"
- opacity?: Opacity
- zIndex?: -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | "-1" | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10"
- showIn?: "dark" | "light"

### FlexProps
- center, wrap?: boolean
- s, xl, l, m, xs?: FlexBreakpointProps
- direction?: "row" | "column" | "row-reverse" | "column-reverse"
- horizontal?: "start" | "center" | "end" | "between" | "around" | "even" | "stretch"
- vertical?: "start" | "center" | "end" | "between" | "around" | "even" | "stretch" | "baseline"
- flex?: FlexValue

### SizeProps
- width?: number | SpacingToken | CSSUnit | "auto" | "fit"
- height?: number | SpacingToken | CSSUnit | "below-header" | "fit"
- maxWidth, minWidth?: number | SpacingToken | CSSUnit
- minHeight, maxHeight?: number | SpacingToken | CSSUnit | "below-header"
- fit, fitWidth, fitHeight, fill, fillWidth, fillHeight?: boolean
- aspectRatio?: CSSProperties["aspectRatio"]

### SpacingProps
- padding, paddingLeft, paddingRight, paddingTop, paddingBottom, paddingX, paddingY, top, right, bottom, left, translateX, translateY?: SpacingToken | number | CSSUnit
- margin, marginLeft, marginRight, marginTop, marginBottom, marginX, marginY?: SpacingToken | number | CSSUnit | "auto"
- gap?: SpacingToken | number | CSSUnit | "-1"

### StyleProps
- textVariant?: TextVariant
- background?: Colors | ColorAlpha | "surface" | "floating" | "overlay" | "page" | "transparent" | "gradient" | `gradient/${number}`
- solid?: Colors | ColorAlpha
- borderTop, borderRight, borderBottom, borderLeft, borderX, borderY, border?: Colors | ColorAlpha | "surface" | "transparent" | boolean
- borderStyle?: "solid" | "dashed"
- borderWidth?: 1 | 2 | 4 | 8 | "1" | "2" | "4" | "8"
- topRadius, rightRadius, bottomRadius, leftRadius, topLeftRadius, topRightRadius, bottomLeftRadius, bottomRightRadius?: RadiusSize
- shadow?: ShadowSize
- emphasis?: boolean | "edge" | "glow" | "aura"
- cursor?: CSSProperties["cursor"] | "interactive" | CursorPresetValue | ReactNode
- blendMode?: BlendMode
- blur, backdropBlur?: BlurSize | number | CSSUnit
- theme?: "light" | "dark" | "invert"
- themeBorder?: BorderStyle
- themeSolid?: SolidType
- themeSurface?: SurfaceStyle
- radius?: RadiusSize | `${RadiusSize}-${RadiusNest}`

### LeafProps
- margin, marginTop, marginRight, marginBottom, marginLeft, marginX, marginY?: SpacingToken | number | CSSUnit | "auto"
- flex?: FlexValue
- fillWidth?: boolean
- position?: CSSProperties["position"]
- top, right, bottom, left?: SpacingToken | number | CSSUnit
- className?: string
- style?: CSSProperties

### TextProps
- as?: ElementType
- textVariant?: TextVariant
- wrap?: CSSProperties["textWrap"]
- family?: TextType
- weight?: TextWeight
- truncate?: boolean
- xl, l, m, s, xs?: TextBreakpointHide

### GridProps
- columns, rows?: GridSize
- minColumnWidth?: number | SpacingToken | CSSUnit
- xl, l, m, s, xs?: GridBreakpointProps

## Types

```ts
type BlendMode = "color" | "screen" | "normal" | "multiply" | "overlay" | "darken" | "lighten" | "difference" | "exclusion" | "hue" | "saturation" | "luminosity" | `color-${"dodge" | "burn"}` | "hard-light" | "soft-light" | "plus-lighter"
type BlurSize = "s" | "xl" | "l" | "m" | "xs"
type BorderStyle = "rounded" | "conservative" | "playful" | "sharp"
type BreadcrumbItem = { label: ReactNode; href?: string; prefixIcon?: IconName }
// type BuiltInIconName is one of these names, and only these:
// academicCap accessibility adjustments archive arrowDown arrowLeft arrowRight arrowUp arrowUpRight arrowsRightLeft aspectRatio at backward ball ban banknotes barChart beaker bell bolt book bookmark briefcase brush bug calendar camera candle car carabiner cart chat check checkBadge checkCircle checkbox chevronDoubleLeft chevronDoubleRight chevronDown chevronLeft chevronRight chevronUp chevronUpDown chevronsLeftRight clipboard close code coffee columns computer copy cpu crop cube danger dark dislike document door download drag dumbbell edit elevator enter externalLink eye eyeDropper eyeOff file filter fire flag folder food forward gift globe grid grip heading heart help hold home hourglass idCard image inbox info key language layers layout leaf lifebuoy light lightbulb like linearGauge link list lock lockOpen lockers logout mail map mapPin maximize medal megaphone menu message microphone minimize minus mobile moreHorizontal moreVertical mountains music newspaper opacity organization paperclip paragraph pause paw payment people person personAdd personRemove phone pieChart play plus presentation puzzle radialGauge redo refresh report return robot rocket ruler scent scissors screen search security send settings shoe shoppingBag sidebar skipBack skipForward smiley sofa sparkle stack stairs star starFill stop store swatch symbol table tablet tag terminal text thermometer ticket time toggle trash tree trend trendDown trendUp trophy truck tshirt tv undo upload video volume volumeOff warning washer weight wifi window wordmark world wrench zoomIn zoomOut
// type ButtonHover is one of these strings: glow pulse pixel sweep rise shine
// type ButtonVariant is one of these strings: link ghost subtle glass primary secondary tertiary
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type ColorAlpha = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success" | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`}/${number}`
// type ColorScheme is one of these strings: neutral brand accent info danger warning success
type ColorWeight = "strong" | "medium" | "weak"
type Colors = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type CursorPresetValue = "rounded" | "dot" | "system" | "soft"
// type FieldSize is one of these strings: s xl l m xs xxs
// type FlexBreakpointProps: an object of these Flex props, all optional (padding* is padding, paddingX, paddingTop and the rest):
// center style direction horizontal vertical wrap flex textVariant background solid border* radius shadow padding* margin* gap top right bottom left width height maxWidth minWidth minHeight maxHeight fit* fill* aspectRatio onBackground onSolid align hide pointerEvents position overflow* scrollbar transition opacity zIndex
// type FlexValue is one of these strings: 0 1 2 3 4 8 12 5 6 7 9 10 11
// type GridBreakpointProps: an object of these Grid props, all optional (padding* is padding, paddingX, paddingTop and the rest):
// style textVariant background solid border* radius shadow padding* margin* gap top right bottom left width height maxWidth minWidth minHeight maxHeight fit* fill* aspectRatio onBackground onSolid align hide pointerEvents position overflow* scrollbar transition opacity zIndex columns rows
// type GridSize is one of these strings: 1 2 3 4 8 12 5 6 7 9 10 11
type IconButtonProps = IconButton props
type IconMotionTrigger = "in" | "hover" | "active"
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type KbarFilter = (items: KbarItem[], query: string) => KbarItem[]
type KbarItem = { id: string; name: string; section: string; shortcut?: string[]; keywords?: string; href?: string; perform?: () => void; icon?: IconName; description?: ReactNode; placeholder?: string; preview?: ReactNode }
// type KbarLabels: optional strings dialog results noResults navigate goTo all tabs preview
type LegacyToast = { variant?: Tone; tone?: Tone; children?: ReactNode; message?: ReactNode; action?: ReactNode; duration?: number }
type LogoSource = string | { light: string; dark: string; }
type NavDensity = "normal" | "compact" | "spacious"
type NavGroups = "accordion" | "flyout"
type NavVariant = "solid" | "subtle" | "minimal"
type NavigationLayout = "grid" | "row" | "column"
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
type RadiusNest = "4" | "8"
// type RadiusSize is one of these strings: s xl l m xs none full
type ShadowSize = "s" | "xl" | "l" | "m" | "xs"
type SidebarCollapsible = false | "rail" | "offcanvas"
type SidebarContextValue = { collapsed: boolean; setCollapsed: (next: boolean) => void; toggle: () => void; width: number; setWidth: (next: number) => void; reset: () => void; minWidth: number; maxWidth: number; mobile: boolean; mobileBelow: SidebarProviderOptions["mobileBelow"]; mobileOpen: boolean; setMobileOpen: (next: boolean) => void; shortcut: string | false }
type SidebarProviderOptions = { defaultWidth?: number; width?: number; onWidthChange?: (width: number) => void; defaultCollapsed?: boolean; collapsed?: boolean; onCollapsedChange?: (collapsed: boolean) => void; minWidth?: number; maxWidth?: number; persist?: string; shortcut?: string | false; mobileBelow?: "xs" | "s" | "m" | "l" | false }
type SolidType = "color" | "contrast" | "inverse"
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StaticSpacingToken is one of these strings: 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StatusIndicatorScheme is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan slate sand gray rose mint dusk
type SurfaceStyle = "glass" | "filled" | "translucent"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
type TabBarBreakpoint = "s" | "l" | "m" | "xs"
type TextBreakpointHide = { hide?: boolean }
type TextType = "body" | "code" | "label" | "display" | "heading"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
type TextWeight = "strong" | "default" | "normal" | "medium"
type Theme = "dark" | "light" | "system"
type ThemeProviderState = { theme: Theme; resolvedTheme: "light" | "dark"; setTheme: (theme: Theme) => void }
// type ThemeSwitcherLabels: optional strings system dark light
type ToastContextProps = { toasts: Toast[]; addToast: (toast: Omit<Toast, "id"> | LegacyToast) => string; removeToast: (id: string) => void }
// type Tone is one of these strings: neutral brand accent info danger warning success
type UserSelect = "text" | "auto" | "none" | "all"
type WorkspaceSwitcherGroup = { id: string; label: string }
type WorkspaceSwitcherItem = { value: string; label: string; description?: ReactNode; src?: string; prefix?: ReactNode; group?: string; keywords?: string[]; disabled?: boolean }
// type WorkspaceSwitcherLabels: optional strings title current search noMatch empty loading pick create
```

## Gotchas

- Built-in icons move with CSS: check, checkbox, bell, plus, the chevrons, the arrows, refresh, eye, heart, trash and menu (others ignore animate). A state icon follows active: <Icon name="chevronDown" active={open} />, <Icon name="heart" active={liked} />, <Icon name="plus" active={adding} /> (turns into a cross). Never rotate an icon with style transform. Button, IconButton and ToggleButton already move their bell, trash, refresh, eye and arrow icons on hover, and ToggleButton passes selected to heart and plus. Timing follows the theme's border; reduced motion stays still.
- An icon in a tinted, outlined or filled square or circle is <Icon box tone="brand" /> (box="outline"|"solid"|"gradient", shape="circle"; size sets the box, 24 to 64px), never a Row with padding, radius and background around an Icon.
- Never cast an icon name with `as IconName`: the cast compiles a name the registry does not have, and it renders nothing. Use a name from iconNames; in data, type the field as IconName ({ icon: IconName }[]) or write the literal `as const`, so the type check still runs.
- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- A Button or IconButton passed as a Dropdown trigger renders a real <button type="button"> with aria-haspopup and aria-expanded, reachable by keyboard. Pass it as trigger as is; never add type="button" or a no-op onClick, or wrap it in a focusable Row, to make it one.
- A context menu is <Dropdown openOn="contextmenu" trigger={region}>{options}</Dropdown>: a real menu (menu roles, arrow keys, Escape returns focus) that opens at the pointer and stays on screen. Set contents so the trigger region renders no box of its own (display: contents) and an absolutely positioned or grid/flex child keeps its layout. Never hand-make a right-click menu.
- Pass a Tag's text once, as label or as children — with both, the children are dropped. Badge and Chip are Tag in 3.0.
- Write 3.0 prop names, not 1.x or 2.x ones from memory: open (not isOpen), checked (not isChecked), SegmentedControl value/onValueChange/defaultValue (not selected/onToggle/defaultSelected), Tag tone (not scheme or variant), Button tone="danger" (not variant="danger"), Text/Heading textVariant (not variant), field size/prefix/suffix/corners (not height/hasPrefix/hasSuffix/radius), Table onSelectedChange (not onSelectionChange), CodeBlock collapsible (not isCollapsible). The validator names the 3.0 prop.
- No designed logo yet: <Logo text="Acme" monogram /> sets the name in type beside a favicon-style mark (a bare shape, black or white with the theme). Never draw an icon or wordmark SVG yourself; a hand-made mark looks worse than the monogram. When the owner's SVGs exist, pass them as icon (it replaces the monogram) and wordmark (an image source, not text).
- Tag is a div by default; inside a sentence (<Text as="p">, <p>) give it as="span".
- A Button in a form that should submit it needs type="submit": with neither onClick, href nor type it renders <button type="button">, which unlike a native <button> never submits.
- Show a field's error after blur or submit, never on open. useForm does it: <Field {...form.field("email")}><Input {...form.control("email")} /></Field>, <Form as="form" noValidate onSubmit={form.handleSubmit}>, <FormErrorSummary errors={form.summary} />.

## Quality bar

- Core's Sidebar family, mounted once in the `layout.tsx` of the routes it frames, never a hand-built sticky Column with its own collapse state: SidebarProvider (persist, the cookie read on the server for the first paint), Sidebar, SidebarHeader, SidebarContent, SidebarFooter
- WorkspaceSwitcher and a SidebarTrigger icon="sidebar" on top; flat Nav sections split by Line in the middle; Help and the account (NavItem with an Avatar prefix) at the foot
- `selectNavHref` picks the one highlighted item; every row has an icon, so the folded rail stays usable
- Below s the Sidebar is a drawer opened by a SidebarTrigger in the content; an app used on a phone adds a TabBar with a TabBarSidebarTrigger and mobileSide="bottom". Every table, calendar and editor has a phone form of its own: Table `phone` roles, an agenda list for a week grid, one pane at a time
- The content panel scrolls, not the page: height="100dvh" on the frame row, overflowY="auto" and minWidth={0} on main, background="surface" radius="l"
- Every view that loads data shows loading (Skeleton shaped like the content), empty (title, one line, the action that fills it), error (Feedback tone="danger" with Retry) and filled, through a typed lib/ data layer of async functions over mock data — even when the brief never mentions data
- The home view is full: a row of StatTiles, recent records in a Table, and one progress or activity list; no half-empty page
- Settings forms: fields in a Column with maxWidth="s", the Save Button under them on the left, never beside a field; notes are a Feedback with a tone, never a grey-filled box
- Nav sections are quiet: a small weak label over each group, no bordered or filled group boxes
- Never render developer setup text (env vars, localhost, file paths, "connect Supabase") to end users; a demo or test mode is one small Tag in the header

## Gold example

These files are not in your project. Write each one your code imports, at your project's own paths, in your final reply.

`ai/starters/app/src/components/AppShell.tsx`

```tsx
"use client";

import {
  Avatar,
  Breadcrumbs,
  Button,
  Column,
  Dropdown,
  Icon,
  Kbar,
  type KbarItem,
  Line,
  Nav,
  NavItem,
  Option,
  Row,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  selectNavHref,
  Text,
  ThemeSwitcher,
  WorkspaceSwitcher,
} from "@once-ui-system/core";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import { app, nav, navLinks, user, workspaces } from "../resources/app";

export function AppShell({
  children,
  saved,
}: {
  children: React.ReactNode;
  saved?: { width?: number; collapsed?: boolean };
}) {
  const pathname = usePathname() ?? "";
  const current = selectNavHref(
    pathname,
    navLinks.map((link) => link.href),
  );
  const [workspace, setWorkspace] = useState(workspaces[0].value);
  const [searchOpen, setSearchOpen] = useState(false);

  const page = navLinks.find((link) => link.href === current);
  const crumbs = [
    { label: app.name, href: navLinks[0].href },
    ...(page ? [{ label: page.label }] : []),
  ];

  const commands: KbarItem[] = navLinks.map((link) => ({
    id: link.href,
    name: link.label,
    section: "Pages",
    shortcut: [],
    keywords: link.label.toLowerCase(),
    href: link.href,
    icon: link.icon,
  }));

  return (
    <SidebarProvider persist="app" defaultWidth={saved?.width} defaultCollapsed={saved?.collapsed}>
      <Row fillWidth height="100dvh" padding="8" gap="8">
        <Sidebar aria-label="Workspace" expandOnHover>
          <SidebarHeader>
            <Row fillWidth gap="4" vertical="center">
              <Column flex={1} minWidth={0}>
                <WorkspaceSwitcher
                  items={workspaces}
                  value={workspace}
                  onValueChange={setWorkspace}
                />
              </Column>
              <SidebarTrigger icon="sidebar" />
            </Row>
          </SidebarHeader>
          <SidebarContent>
            <Nav density="compact" tone="brand" aria-label="Main">
              {nav.map((section, index) => (
                <Fragment key={section.key}>
                  {index > 0 && <Line marginY="4" background="neutral-alpha-weak" />}
                  {section.items.map((link) => (
                    <NavItem
                      key={link.href}
                      href={link.href}
                      icon={link.icon}
                      label={link.label}
                      selected={link.href === current}
                    />
                  ))}
                </Fragment>
              ))}
            </Nav>
          </SidebarContent>
          <SidebarFooter>
            <Nav density="compact" aria-label="Account">
              <Dropdown
                placement="right-end"
                trigger={
                  <NavItem
                    label={user.name}
                    prefix={
                      <Avatar
                        size="xs"
                        value={initials(user.name)}
                        src={user.avatar || undefined}
                      />
                    }
                  />
                }
              >
                <Column padding="4" gap="2" minWidth="12rem">
                  <Column paddingX="12" paddingY="8">
                    <Text textVariant="label-strong-s">{user.name}</Text>
                    <Text textVariant="body-default-xs" onBackground="neutral-weak">
                      {user.email}
                    </Text>
                  </Column>
                  <Option
                    value="sign-out"
                    label="Sign out"
                    prefix={<Icon name="logout" size="s" onBackground="neutral-weak" />}
                  />
                </Column>
              </Dropdown>
            </Nav>
          </SidebarFooter>
        </Sidebar>

        <Column
          as="main"
          flex={1}
          minWidth={0}
          overflowY="auto"
          horizontal="center"
          background="surface"
          border
          radius="l"
        >
          <Row fillWidth vertical="center" gap="8" paddingX="16" paddingY="8">
            {/* Opens the sidebar's drawer on a phone; above `s` the sidebar is in view. */}
            <Row hide s={{ hide: false }}>
              <SidebarTrigger />
            </Row>
            <Row flex={1} minWidth={0}>
              <Breadcrumbs items={crumbs} />
            </Row>
            <Button
              size="s"
              variant="secondary"
              prefixIcon="search"
              label="Search"
              onClick={() => setSearchOpen(true)}
            />
            <ThemeSwitcher collapsed direction="column" />
          </Row>
          <Column maxWidth="xl" paddingX="24" paddingY="32" fitHeight>
            {children}
          </Column>
        </Column>
      </Row>
      <Kbar items={commands} open={searchOpen} onOpenChange={setSearchOpen} />
    </SidebarProvider>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
```

`ai/starters/app/src/resources/app.ts`

```tsx
import type { IconName } from "@once-ui-system/core";

export const app = {
  name: "Acme",
  description: "The Acme app",
};

export const user = {
  name: "Jane Doe",
  email: "jane@example.com",
  avatar: "", // an image URL, or "" for initials
};

export const workspaces = [{ value: "acme", label: "Acme", description: "Owner" }];

export type NavLink = { href: string; label: string; icon: IconName };
export type NavSection = { key: string; items: NavLink[] };

export const nav: NavSection[] = [
  { key: "main", items: [{ href: "/home", label: "Home", icon: "home" }] },
  { key: "settings", items: [{ href: "/settings/profile", label: "Profile", icon: "person" }] },
];

export const navLinks: NavLink[] = nav.flatMap((section) => section.items);
```

`ai/starters/app/src/app/(app)/layout.tsx`

```tsx
import { parseSidebarCookie, sidebarCookieName } from "@once-ui-system/core";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { AppShell } from "../../components/AppShell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <SavedShell>{children}</SavedShell>
    </Suspense>
  );
}

async function SavedShell({ children }: { children: React.ReactNode }) {
  const saved = parseSidebarCookie((await cookies()).get(sidebarCookieName("app"))?.value);
  return <AppShell saved={saved}>{children}</AppShell>;
}
```
