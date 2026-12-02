# Pricing page

Three tiers, highlighted middle tier, feature comparison table, FAQ accordion

This file is complete: the rules, the props, mixins and types of every component below, their gotchas, the quality bar and a gold example. It is the one bundle you read: a second one doubles what every later turn re-sends. For a component it lacks, read `ai/components/<Name>.md`, in the same step as this file; the other screens of such an app usually need `StyleScope`, `LogoCloud` and `Drawer`. Never open `ai/tooling/`. Put every file you write in your final reply.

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
| `width={32}` (token: `32` = `"32"` = 2rem), `maxWidth="40rem"` | `maxWidth={40}` for 40rem (2.x; `40` is now 2.5rem) |
| `border` | `border="neutral-alpha-weak"` |
| `<Logo wordmark={{ light, dark }} />` | a `<Logo showIn="dark">` and a `<Logo showIn="light">` |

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


### Decoration

Absolute layers: `position="absolute" top="0" left="0" fill pointerEvents="none"`, content `zIndex={1}`.

- `zIndex` only inside that layer group (or on a sticky header over its pane); never on a lone element, never a page-wide ladder
- Gradient `width` is quarter-percent (400 = 100%); glows 100–200. Glow colours `brand-alpha-medium` or `brand/12`, not `brand-background-weak`; in artwork CSS `color-mix(in srgb, var(--brand-alpha) 12%, transparent)`
- Ambient layers on the full-bleed section wrapper, outside the `maxWidth` column; one per section; motion in the hero + one CTA max. A hero scene that shows the product's work is artwork, outside this budget


### Motion

- Every `duration`, `delay` and interval is **milliseconds**: `delay={index * 100}`; `CelebrationFx`/`WeatherFx` `duration={5000}`. `RevealFx`/`ShineFx`/`CountFx` take `duration`, `TypeFx` `charDuration`
- `speed` is a multiplier (`1` default) or `"slow"`/`"medium"`/`"fast"`: `MatrixFx`, `WeatherFx`, `ParticleFx`, `CelebrationFx`, `Effect`, `Scroller` `auto.speed`, `GlitchFx`, `LetterFx`
- `RevealFx translateY`: prefer `"8"`–`"16"` tokens. Viewport reveal: `useInViewport` latched into `RevealFx revealed`; `CountFx` is driven by `value`, no trigger prop
- Animate all siblings in a set or none — never one lone animated card
- Icon motion answers what the person did: one icon with `active={open}` (chevrons, `plus`, `heart`, `menu`), never a swap like `open ? "chevronUp" : "chevronDown"` (Button/IconButton: `iconActive={open}`); `check` with `animate` when a save lands; a bell with `replay={unreadCount}`. Never on load, never a loop; decorative icons stay still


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
| Formatted text | `RichTextEditor` from `/richtext` (HTML value; works in a `Field`), never `contentEditable` or Markdown in a `Textarea` |
| MDX content | `mdxComponents` / `createMdxComponents` from `/mdx` |
| Multi-part component | List prop (`items`, `columns`, `options`) for same-shaped data, else named parts (`SortableItem`); never `Sortable.Item` |


### Imports

Most things come from the package root. These do not — each component says where it
comes from when it is not the root:

| Import | From |
|--------|------|
| `LayoutProvider` in a **Next.js** app; `createOgFetchRoute`, `createOgProxyRoute` | `@once-ui-system/core/next` |
| `defineConfig`, `OnceUIConfig` in `once-ui.config` | `@once-ui-system/core/config` (also on the root) |
| the effects: `RevealFx`, `CountFx`, `TypeFx`, `MatrixFx`, `Effect`, every `*Fx` | `@once-ui-system/fx` (a package: install it) |

Naming one of these from the root does not resolve — except `defineConfig`
(on both) and `LayoutProvider`, which resolves and then silently renders plain
`<a>` and `<img>` in a Next.js app. `IconName` is a real union, so an unregistered icon
name is a type error — take names (the IconName type below). Brand marks
are not in the set: an app registers them by augmenting `IconLibraryOverrides`.


### Types — the common type errors

Every type a prop names is defined in the slice's (or bundle's) `types`.

- Responsive `xl`/`l`/`m`/`s`/`xs` props exist only on `Flex`, `Row`, `Column` and `Grid`; `Text` and `Heading` take only `s={{ hide: true }}`. Leaves (`Button`, fields and controls, `Text`, `Heading`, `Icon`, `Avatar`, `Kbd`…) take only margins, `flex`, `fillWidth`, `position` and offsets, `className` and `style`: padding, background, border, radius, sizes and breakpoints go on a wrapper Row or Column.
- `vertical`/`horizontal`: `start | center | end | between | around | even | stretch` — no `baseline` (write `style={{ alignItems: "baseline" }}`).
- Spacing (`gap`, `padding`, …) takes the SpacingToken values below: `"4"`, `"8"`, `"12"`, `"16"`, `"20"`, `"24"`, `"32"`, `"40"`… — no `"6"` or `"10"`.
- `as` on `Flex`/`Row`/`Column`/`Grid` types the element: `<Column as="form" onSubmit={…}>`, `<Row as="button" type="submit">`; `as="ul"`/`"ol"` drops bullets, `as="button"` the button chrome. Other components take no `as`.
- `Row`, `Column` and `Grid` have no `span`: a child spanning grid columns uses `style={{ gridColumn: "span 2" }}`.
- `variant` is appearance (Button: `primary | secondary | tertiary | ghost | link`), `tone` the palette (`brand | accent | neutral | info | success | warning | danger`) on Button, IconButton, Tag, Feedback, Toast and `addToast`. Text/Heading take `textVariant`. Badge and Chip are `Tag` (`variant="announce"`; `selected`/`onRemove` make a toggle).
- `Checkbox`, `Switch` and `RadioButton` take `checked` + `onCheckedChange(checked)`; `onChange` is their input's native event.
- Never wrap primary content (headlines, prices, KPIs, CTAs) in `RevealFx`: it stays blurred until the reveal ends.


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

### Grid
Mixins: CommonProps, DisplayProps, GridProps, SizeProps, SpacingProps, StyleProps.
- as?: ElementType
- position?: CSSProperties["position"] = relative
- scrollbar?: "default" | "minimal" = minimal
- masonry?: boolean

### Heading
Mixins: CommonProps, LeafProps, TextProps.
Avoid: Layout props: it takes padding, margin, flex and s={{ hide }} but no other breakpoint props, border, radius or background; wrap it in a Row for those. A key cap is Kbd
- wrap?: CSSProperties["textWrap"] = balance
- opacity?: Opacity

### Text
Mixins: CommonProps, LeafProps, TextProps.
Avoid: Layout props: it takes padding, margin, flex and s={{ hide }} but no other breakpoint props, border, radius or background; wrap it in a Row for those. A key cap is Kbd
- opacity?: Opacity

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

### Background
- gradient?: GradientProps = {}
- dots?: DotsProps = {}
- grid?: GridProps = {}
- lines?: LinesProps = {}
- mask?: MaskProps
- className?: string
- style?: React.CSSProperties
- children?: React.ReactNode

### MatrixFx (from `@once-ui-system/fx`)
- speed?: Speed
- colors?: string[] = ["brand-solid-medium"]
- size, spacing?: number = 3
- revealFrom?: "center" | "top" | "bottom" | "left" | "right" = center
- trigger?: "hover" | "instant" | "mount" | "click" | "manual" = instant
- active, flicker?: boolean = false
- bulge?: BulgeConfig
- fps?: number = 60
- reducedMotion?: boolean | "auto" = auto
- children?: React.ReactNode

### BlobFx (from `@once-ui-system/fx`)
- seed?: number = 0

### RevealFx (from `@once-ui-system/fx`)
- children: React.ReactNode
- duration?: number = 2000
- delay?: number = 0
- defaultRevealed?: boolean = false
- translateY?: number | SpacingToken | CSSUnit
- revealed?: boolean
- style?: React.CSSProperties
- className?: string

### CountFx (from `@once-ui-system/fx`)
Extends Text.
Mixins: CommonProps, LeafProps, TextProps.
- value: number
- duration?: number = 1000
- easing?: "linear" | "ease-out" | "ease-in-out" = ease-out
- format?: (value: number) => string
- separator?: string
- decimals?: number
- effect?: "simple" | "wheel" | "smooth" = simple
- children?: React.ReactNode
- opacity?: Opacity

### SegmentedControl
Extends Scroller.
- buttons: ButtonOption[]
- value, defaultValue, className?: string
- onValueChange?: ( value: string, event: React.MouseEvent<HTMLButtonElement> | undefined, details?: ChangeDetails, ) => void
- disabled, compact?: boolean = false
- fillWidth, sliding, scroll?: boolean = true
- semantics?: "tabs" | "radio" = tabs
- style?: React.CSSProperties

### Scroller
- children?: React.ReactNode
- direction?: "row" | "column"
- fadeColor?: BaseColor
- onItemClick, onActiveChange?: (index: number) => void
- radius?: RadiusSize
- labels?: ScrollerLabels
- auto?: boolean | ScrollerAuto
- controlPlacement?: ScrollTrackControlPlacement
- infinite, draggable, clip?: boolean
- markers?: boolean | "top" | "bottom"
- step, active?: number
- proximity?: boolean | number
- tile?: React.ComponentProps<typeof Column>

### Table
- columns: TableColumn<T>[]
- rows: T[]
- onRowClick?: (row: T, index: number) => void
- searchable, columnsMenu, selectable, paginated, showFirstLast, loading, keepRowsWhileLoading, stickyHeader, virtualize, striped, compact?: boolean = false
- searchPlaceholder?: string = Search...
- search, aria-label, aria-labelledby?: string
- defaultSearch?: string = ""
- onSearchChange?: (search: string) => void
- matchSearch?: (row: T, query: string) => boolean
- filters, defaultFilters?: TableFilters
- onFiltersChange?: (filters: TableFilters) => void
- columnVisibility, defaultColumnVisibility?: Record<string, boolean>
- onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void
- toolbar, loadingState, emptyState, noResultsState?: ReactNode
- onQueryChange?: (query: TableQuery) => void
- actions?: TableAction<T>[]
- rowClassName?: (row: T, index: number) => string | undefined
- cellClassName?: (row: T, index: number, columnIndex: number) => string | undefined
- getRowId?: (row: T, index: number) => string
- sort?: TableSort | null
- defaultSort?: TableSort | null = null
- onSortChange?: (sort: TableSort | null) => void
- selected, defaultSelected?: string[]
- onSelectedChange?: (selected: string[]) => void
- getRowLabel?: (row: T) => string
- page, perPage, count, total?: number
- defaultPage?: number = 1
- onPageChange?: (page: number) => void
- defaultPerPage?: number = 10
- perPageOptions?: number[]
- onPerPageChange?: (perPage: number) => void
- rowHeight?: number = 49
- hoverable?: boolean = true
- labels?: Partial<TableLabels>

### AccordionGroup
- items: AccordionItem[]
- size?: CondensedTShirtSizes = m
- autoCollapse?: boolean = true
- titleVariant?: TextVariant
- className?: string
- style?: React.CSSProperties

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
- error, focusRing, loading?: boolean = false
- errorMessage, description, prefix, suffix?: ReactNode
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- variant?: "default" | "ghost" = default
- characterCount?: boolean
- cursor?: undefined | "interactive"
- onValueChange?: (value: string, details?: ChangeDetails) => void
- validate?: (value: ReactNode) => ReactNode | null
- reveal, fillWidth?: boolean = true
- span?: number

### Avatar
Mixins: LeafProps.
- size?: TShirtSizes | number | CSSUnit = m
- value, src?: string
- unoptimized, loading, empty?: boolean
- icon?: IconName
- statusIndicator?: { scheme: StatusIndicatorScheme; tone?: undefined } | { tone: Tone; scheme?: undefined }
- style?: CSSProperties = {}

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
- text, href?: string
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

## Hooks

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
- background?: Colors | ColorAlpha | "surface" | "overlay" | "page" | "transparent" | "gradient" | `gradient/${number}`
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

### GridProps
- columns, rows?: GridSize
- minColumnWidth?: number | SpacingToken | CSSUnit
- xl, l, m, s, xs?: GridBreakpointProps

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

## Types

```ts
type AccordionItem = { title: React.ReactNode; content: React.ReactNode; defaultOpen?: boolean }
type BaseColor = Exclude<ColorValue, string & {}> | "page" | "surface" | "overlay" | "transparent"
type BlendMode = "color" | "screen" | "normal" | "multiply" | "overlay" | "darken" | "lighten" | "difference" | "exclusion" | "hue" | "saturation" | "luminosity" | `color-${"dodge" | "burn"}` | "hard-light" | "soft-light" | "plus-lighter"
type BlurSize = "s" | "xl" | "l" | "m" | "xs"
type BorderStyle = "rounded" | "conservative" | "playful" | "sharp"
type BreakpointKey = "s" | "xl" | "l" | "m" | "xs"
// type BuiltInIconName is one of these names, and only these:
// academicCap accessibility adjustments archive arrowDown arrowLeft arrowRight arrowUp arrowUpRight arrowsRightLeft aspectRatio at backward ball ban banknotes barChart beaker bell bolt book bookmark briefcase brush bug calendar camera candle car carabiner cart chat check checkBadge checkCircle checkbox chevronDoubleLeft chevronDoubleRight chevronDown chevronLeft chevronRight chevronUp chevronUpDown chevronsLeftRight clipboard close code coffee columns computer copy cpu crop cube danger dark dislike document door download drag dumbbell edit elevator enter externalLink eye eyeDropper eyeOff file filter fire flag folder food forward gift globe grid grip heading heart help hold home hourglass idCard image inbox info key language layers layout leaf lifebuoy light lightbulb like linearGauge link list lock lockOpen lockers logout mail map mapPin maximize medal megaphone menu message microphone minimize minus mobile moreHorizontal moreVertical mountains music newspaper opacity organization paperclip paragraph pause paw payment people person personAdd personRemove phone pieChart play plus presentation puzzle radialGauge redo refresh report return robot rocket ruler scent scissors screen search security send settings shoe shoppingBag sidebar skipBack skipForward smiley sofa sparkle stack stairs star starFill stop store swatch symbol table tablet tag terminal text thermometer ticket time toggle trash tree trend trendDown trendUp trophy truck tshirt tv undo upload video volume volumeOff warning washer weight wifi window wordmark world wrench zoomIn zoomOut
type BulgeConfig = { type?: "ripple" | "wave"; duration?: number; intensity?: number; repeat?: boolean; delay?: number }
// type ButtonHover is one of these strings: pulse glow pixel sweep rise shine
type ButtonOption = LeafProps & { value: string; description?: ReactNode; label?: ReactNode; children?: ReactNode; horizontal?: "start" | "center" | "end" | "between"; radius?: RadiusSize; href?: string; disabled?: boolean; size?: TShirtSizes; corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"; variant?: "ghost" | "outline" | "subtle"; tone?: Tone; weight?: "default" | "strong"; rounded?: boolean; prefixIcon?: IconName; suffixIcon?: IconName; truncate?: boolean }
// type ButtonVariant is one of these strings: link ghost subtle primary secondary tertiary
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type ColorAlpha = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success" | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`}/${number}`
// type ColorScheme is one of these strings: neutral brand accent info danger warning success
type ColorValue = Exclude<BaseColor, "page" | "surface" | "overlay" | "transparent"> | string & {}
type ColorWeight = "strong" | "medium" | "weak"
type Colors = Exclude<ColorValue, string & {}>
type ColumnHide = Partial<Record<BreakpointKey, boolean>>
type CondensedTShirtSizes = "s" | "l" | "m"
type CursorPresetValue = "rounded" | "dot" | "system" | "soft"
type DotsProps = { display?: boolean; opacity?: DisplayProps["opacity"]; color?: ColorValue; size?: SpacingToken }
// type FieldSize is one of these strings: s xl l m xs xxs
// type FlexBreakpointProps: an object of these Flex props, all optional (padding* is padding, paddingX, paddingTop and the rest):
// center style direction horizontal vertical wrap flex textVariant background solid border* radius shadow padding* margin* gap top right bottom left width height maxWidth minWidth minHeight maxHeight fit* fill* aspectRatio onBackground onSolid align hide pointerEvents position overflow* scrollbar transition opacity zIndex
// type FlexValue is one of these strings: 0 1 2 3 4 8 12 5 6 7 9 10 11
type GradientProps = { display?: boolean; opacity?: DisplayProps["opacity"]; x?: number | CSSUnit; y?: number | CSSUnit; width?: number | CSSUnit; height?: number | CSSUnit; tilt?: number; colorStart?: ColorValue; colorEnd?: ColorValue }
// type GridBreakpointProps: an object of these Grid props, all optional (padding* is padding, paddingX, paddingTop and the rest):
// style textVariant background solid border* radius shadow padding* margin* gap top right bottom left width height maxWidth minWidth minHeight maxHeight fit* fill* aspectRatio onBackground onSolid align hide pointerEvents position overflow* scrollbar transition opacity zIndex columns rows
// type GridSize is one of these strings: 1 2 3 4 8 12 5 6 7 9 10 11
type IconButtonProps = IconButton props
type IconMotionTrigger = "in" | "hover" | "active"
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type LegacyToast = { variant?: Tone; tone?: Tone; children?: ReactNode; message?: ReactNode; action?: ReactNode; duration?: number }
type LinesProps = { display?: boolean; opacity?: DisplayProps["opacity"]; size?: SpacingToken; thickness?: number; angle?: number; color?: ColorValue }
type LogoSource = string | { light: string; dark: string; }
type MaskProps = Mask props
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
type RadiusNest = "4" | "8"
// type RadiusSize is one of these strings: s xl l m xs none full
type ScrollTrackControlPlacement = `${"top" | "bottom"}-${"end" | "start" | "center" | "between"}`
type ScrollerAuto = { speed?: Speed; hover?: "slow" | "pause" | "none"; reverse?: boolean; gap?: number | string }
type ScrollerLabels = { previous?: string; next?: string }
type ShadowSize = "s" | "xl" | "l" | "m" | "xs"
type SolidType = "color" | "contrast" | "inverse"
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
type Speed = number | "medium" | "slow" | "fast"
// type StaticSpacingToken is one of these strings: 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StatusIndicatorScheme is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan slate sand gray rose mint dusk
type SurfaceStyle = "filled" | "translucent"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
type TableAction = { icon: string; label?: string; tooltip?: string; variant?: "primary" | "secondary" | "tertiary" | "ghost"; tone?: Tone; onClick: (row: unknown, index: number) => void; disabled?: (row: unknown, index: number) => boolean }
type TableColumn = { key: string; header: ReactNode; cell?: (row: T, index: number) => ReactNode; sortable?: boolean; sort?: (a: T, b: T) => number; align?: "left" | "center" | "right"; width?: string; label?: string; filter?: TableColumnFilter<T>; hide?: ColumnHide; edit?: TableColumnEdit<T> }
type TableColumnEdit = { onCommit: (row: T, value: string, index: number) => void; value?: (row: T) => string; type?: "text" | "number"; disabled?: (row: T, index: number) => boolean }
type TableColumnFilter = { options: { value: string; label: ReactNode }[]; multiple?: boolean; match?: (row: T, value: TableFilterValue) => boolean }
type TableFilterValue = string | string[]
type TableFilters = { [key: string]?: TableFilterValue }
type TableLabels = { selectAll: string; selectRow: string; pagination: string; search: string; actions: string; filterAll: string; columns: string; noResults: string; noResultsHint: string; clearFilters: string; results: (count: number) => string; edit: string; previous: string; next: string; first: string; last: string; perPage: string }
type TableQuery = { page: number; perPage: number; sort: TableSort | null; search: string; filters: TableFilters }
type TableSort = { key: string; direction: "asc" | "desc" }
type TextBreakpointHide = { hide?: boolean }
type TextType = "body" | "code" | "label" | "display" | "heading"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
type TextWeight = "strong" | "default" | "normal" | "medium"
type Theme = "dark" | "light" | "system"
type ThemeSwitcherLabels = { system?: string; dark?: string; light?: string }
type ToastContextProps = { toasts: Toast[]; addToast: (toast: Omit<Toast, "id"> | LegacyToast) => string; removeToast: (id: string) => void }
// type Tone is one of these strings: neutral brand accent info danger warning success
type UserSelect = "text" | "auto" | "none" | "all"
```

## Gotchas

- x/y are percent positions of the container (50/50 = center).
- Never cast an icon name with `as IconName`: the cast compiles a name the registry does not have, and it renders nothing. Use a name from iconNames; in data, type the field as IconName ({ icon: IconName }[]) or write the literal `as const`, so the type check still runs.
- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- A Button or IconButton passed as a Dropdown trigger renders a real <button type="button"> with aria-haspopup and aria-expanded, reachable by keyboard. Pass it as trigger as is; never add type="button" or a no-op onClick, or wrap it in a focusable Row, to make it one.
- Pass a Tag's text once, as label or as children — with both, the children are dropped. Badge and Chip are Tag in 3.0.
- Write 3.0 prop names, not 1.x or 2.x ones from memory: open (not isOpen), checked (not isChecked), SegmentedControl value/onValueChange/defaultValue (not selected/onToggle/defaultSelected), Tag tone (not scheme or variant), Button tone="danger" (not variant="danger"), Text/Heading textVariant (not variant), field size/prefix/suffix/corners (not height/hasPrefix/hasSuffix/radius), Table onSelectedChange (not onSelectionChange), CodeBlock collapsible (not isCollapsible). The validator names the 3.0 prop.
- No designed logo yet: <Logo text="Acme" monogram /> sets the name in type beside a favicon-style mark (a bare shape, black or white with the theme). Never draw an icon or wordmark SVG yourself; a hand-made mark looks worse than the monogram. When the owner's SVGs exist, pass them as icon (it replaces the monogram) and wordmark (an image source, not text).
- Tag is a div by default; inside a sentence (<Text as="p">, <p>) give it as="span".
- overflow="hidden" on full-bleed sections clips glows into hard bands — only use when parent has radius.
- A Button in a form that should submit it needs type="submit": with neither onClick, href nor type it renders <button type="button">, which unlike a native <button> never submits.
- Show a field's error after it is blurred or the form is submitted, never on open: keep a touched flag per field and pass errorMessage={touched.email ? errors.email : undefined}. A form or Dialog that opens with red required-field errors reads as broken.
- Built-in icons move with CSS: check, checkbox, bell, plus, the chevrons, the arrows, refresh, eye, heart, trash and menu (others ignore animate). A state icon follows active: <Icon name="chevronDown" active={open} />, <Icon name="heart" active={liked} />, <Icon name="plus" active={adding} /> (turns into a cross). Never rotate an icon with style transform. Button, IconButton and ToggleButton already move their bell, trash, refresh, eye and arrow icons on hover, and ToggleButton passes selected to heart and plus. Timing follows the theme's border; reduced motion stays still.

## Quality bar

- 104
- Column background="surface" border radius="l" — not Card
- border="brand-alpha-medium" + Background gradient glow

## Recipes

### 2. MatrixFx hero strip (with fade-out)

Animated matrix field behind a hero, faded into the page with a `page-background` gradient so it doesn't compete with content. Pair exactly like this:

```tsx
<Column fillWidth minHeight="s" center overflow="hidden">
  <MatrixFx
    position="absolute" top="0" left="0" fill
    flicker size={1.5} spacing={8}
    colors={["brand-solid-strong"]}
    bulge={{ type: "wave", duration: 3000, intensity: 20, repeat: true }}
  />
  <Background
    position="absolute" top="0" left="0" fill pointerEvents="none"
    gradient={{ display: true, colorStart: "page-background", x: 0, y: "50%", width: "150%", height: "300%" }}
  />
  <Column zIndex={1} center gap="16" padding="48">
    {/* hero content */}
  </Column>
</Column>
```
### 3. Highlighted card glow

For the emphasized item in a set (e.g. "most popular" pricing tier). Border + top glow, nothing else:

```tsx
<Card fillWidth padding="24" radius="l" background="surface" border="brand-alpha-medium" overflow="hidden">
  <Background
    position="absolute" top="0" left="0" fill pointerEvents="none"
    gradient={{
      display: true,
      colorStart: "brand-alpha-medium",
      colorEnd: "static-transparent",
      x: "50%", y: 0,
      width: "200%", height: "60%",
      opacity: 50,
    }}
  />
  <Column zIndex={1} gap="20" fillWidth>
    {/* card content */}
  </Column>
</Card>
```
### 4. BlobFx ambient panel

Self-contained drifting brand/accent blobs (already blurred and pointer-transparent). Use behind a final CTA or feature visual — counts as continuous motion:

```tsx
<Card fillWidth radius="l" border overflow="hidden" padding="48">
  <BlobFx position="absolute" top="0" left="0" fill opacity={60} seed={2} />
  <Column zIndex={1} center gap="24">
    {/* CTA content */}
  </Column>
</Card>
```

## Gold example

```tsx
"use client";

import {
  Background,
  Button,
  Column,
  Grid,
  Heading,
  Icon,
  Row,
  SegmentedControl,
  Table,
  Tag,
  Text,
  useInViewport,
} from "@once-ui-system/core";
import { BlobFx, CountFx, MatrixFx, RevealFx } from "@once-ui-system/fx";
import { useEffect, useRef, useState } from "react";

type Billing = "monthly" | "yearly";

const tiers = [
  {
    name: "Starter",
    description: "For solo builders shipping their first product.",
    price: { monthly: 19, yearly: 15 },
    features: ["3 projects", "5 team members", "Core analytics"],
    cta: "Start with Starter",
  },
  {
    name: "Pro",
    description: "For growing teams that need speed and depth.",
    price: { monthly: 49, yearly: 39 },
    features: ["Unlimited projects", "25 team members", "API access", "Priority support"],
    cta: "Start free trial",
    highlighted: true,
  }, /* …1 more like these */,
];

export function PricingExample() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const tiersRef = useRef<HTMLDivElement>(null);
  const tiersInViewport = useInViewport(tiersRef);
  const [tiersSeen, setTiersSeen] = useState(false);
  useEffect(() => {
    if (tiersInViewport) setTiersSeen(true);
  }, [tiersInViewport]);

  return (
    <Column as="main" fillWidth horizontal="center" gap="104" paddingBottom="104">
      <Column fillWidth center overflow="hidden" paddingY="80">
        <MatrixFx
          position="absolute"
          top="0"
          left="0"
          fill
          flicker
          size={1.5}
          spacing={8}
          colors={["brand-solid-strong"]}
          bulge={{ type: "wave", duration: 3000, intensity: 20, repeat: true }}
        />
        <Background
          position="absolute"
          top="0"
          left="0"
          fill
          pointerEvents="none"
          gradient={{
            display: true,
            colorStart: "page-background",
            x: 0,
            y: "50%",
            width: "150%",
            height: "300%",
          }}
        />
        <Column zIndex={1} center gap="24" padding="48" maxWidth="48rem">
          <Text textVariant="label-default-s" onBackground="brand-medium">
            Pricing
          </Text>
          <Heading as="h1" textVariant="display-strong-xl" align="center">
            Pay for momentum, not seats
          </Heading>
          <Text textVariant="body-default-l" onBackground="neutral-weak" align="center">
            Start free, scale when you're ready.
          </Text>
        </Column>
      </Column>

      <Column fillWidth horizontal="center">
        <Column maxWidth="l" gap="40">
          <Row
            fillWidth
            horizontal="between"
            vertical="end"
            gap="24"
            s={{ direction: "column", horizontal: "start" }}
          >
            <Heading as="h2" textVariant="display-strong-xs">
              Three plans, one decision
            </Heading>
            <SegmentedControl
              aria-label="Billing period"
              value={billing}
              onValueChange={(value) => setBilling(value as Billing)}
              buttons={[
                { value: "monthly", label: "Monthly" },
                { value: "yearly", label: "Yearly −20%" },
              ]}
            />
          </Row>

          <Grid ref={tiersRef} columns="3" gap="24" s={{ columns: 1 }}>
            {tiers.map((tier, index) => (
              <RevealFx
                key={tier.name}
                fill
                revealed={tiersSeen}
                translateY="8"
                delay={index * 100}
              >
                <Column
                  fill
                  background="surface"
                  border={tier.highlighted ? "brand-alpha-medium" : "neutral-alpha-weak"}
                  radius="l"
                  padding="32"
                  overflow="hidden"
                >
                  {tier.highlighted && (
                    <Background
                      position="absolute"
                      top="0"
                      left="0"
                      fill
                      pointerEvents="none"
                      gradient={{
                        display: true,
                        colorStart: "brand-alpha-medium",
                        colorEnd: "static-transparent",
                        x: "50%",
                        y: 0,
                        width: "200%",
                        height: "60%",
                        opacity: 50,
                      }}
                    />
                  )}
                  <Column zIndex={1} fill gap="24">
                    <Row fillWidth horizontal="between" vertical="center">
                      <Heading as="h3" textVariant="heading-strong-m">
                        {tier.name}
                      </Heading>
                      {tier.highlighted && <Tag tone="brand" size="s" label="Most popular" />}
                    </Row>
                    <Text textVariant="body-default-s" onBackground="neutral-weak">
                      {tier.description}
                    </Text>
                    {tier.price ? (
                      <Row vertical="end" gap="2">
                        <Text textVariant="display-strong-s">$</Text>
                        <CountFx
                          textVariant="display-strong-s"
                          value={tier.price[billing]}
                          effect="wheel"
                          duration={400}
                        />
                        <Column paddingBottom="4" paddingLeft="4">
                          <Text textVariant="label-default-s" onBackground="neutral-weak">
                            / mo
                          </Text>
                        </Column>
                      </Row>
                    ) : (
                      <Text textVariant="display-strong-s">Custom</Text>
                    )}
                    <Column flex={1} gap="12">
                      {tier.features.map((feature) => (
                        <Row key={feature} gap="12" vertical="center">
                          <Icon name="check" size="xs" onBackground="brand-medium" />
                          <Text textVariant="body-default-s">{feature}</Text>
                        </Row>
                      ))}
                    </Column>
                    <Button
                      fillWidth
                      variant={tier.highlighted ? "primary" : "secondary"}
                      arrowIcon={tier.highlighted}
                    >
                      {tier.cta}
                    </Button>
                  </Column>
                </Column>
              </RevealFx>
            ))}
          </Grid>
        </Column>
      </Column>

      <Column
        fillWidth
        horizontal="center"
        background="neutral-alpha-weak"
        paddingY="80"
        paddingX="24"
      >
        <Column maxWidth="l" gap="40">
          <Heading as="h2" textVariant="display-strong-xs">
            Every feature, side by side
          </Heading>
          <Table
            fillWidth
            columns={[
              { header: "Feature", key: "feature" },
              { header: "Starter", key: "starter" },
              { header: "Pro", key: "pro" },
            ]}
            rows={[
              ["Projects", "3", "Unlimited"],
              ["API access", "—", "✓"],
            ]}
          />
        </Column>
      </Column>

      <Column fillWidth horizontal="center">
        <Column maxWidth="l" radius="xl" border overflow="hidden" padding="64" center>
          <BlobFx position="absolute" top="0" left="0" fill opacity={60} seed={2} />
          <Column zIndex={1} center gap="24" maxWidth="40rem">
            <Heading as="h2" textVariant="display-strong-s" align="center">
              Ship your next launch on Pro
            </Heading>
            <Button arrowIcon>Start free trial</Button>
          </Column>
        </Column>
      </Column>
    </Column>
  );
}
```
