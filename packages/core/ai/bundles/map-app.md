# Map app

A map-first app: full-bleed Map with floating panels for the list and the selected item, markers that cluster, areas, filters, and every loading, empty and error state

This file is complete: the rules, the props, mixins and types of every component below, their gotchas, the quality bar and a gold example. It is the one bundle you read: a second one doubles what every later turn re-sends. For a component it lacks, read `ai/components/<Name>.md`, in the same step as this file; the other screens of such an app usually need `Select`. Never open `ai/tooling/`. Put every file you write in your final reply.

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
- One raised `surface` for content on `page`; sections inside are spacing + `borderTop`, not grey cards; one border per edge: a pane, map or list inside a bordered surface has none of its own
- No grey fills: neutral backgrounds only for lines, hover, selection; main surfaces and panes are white (`surface`) on the near-white page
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
| `Map`, `MapMarker(s)`, `MapPin`, `MapPopup`, `MapCircle` | `@once-ui-system/core/map` (needs `maplibre-gl`) |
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

House look first, once on the root `ThemeProvider`: `neutralSeed` a mid grey leaning to one hue (`"#6b7389"`), one `brandSeed`, `solid: "inverse"`, own `--font-heading`; the tint shows in dark mode (`pageBackground`/`surfaceBackground` `{ dark }`), light stays near white (page `#f9f9f9`, surfaces white). Colour only: control sizes and filter rows stay as the bundle sets them. Linked titles `SmartLink unstyled` in ink; no ambient decoration.

## Components

`?` optional, `= x` default, `- a, b?: T` two props of type `T`. Mixins add the props listed under Mixins; a component without a Mixins line takes all six layout mixins (CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps).

### Map (from `@once-ui-system/core/map`)
- viewport, defaultViewport?: MapViewport
- onViewportChange?: (viewport: MapViewport) => void
- bounds?: readonly LngLat[]
- boundsPadding, boundsMaxZoom, minZoom, maxZoom?: number
- mapStyle?: MapStyle
- tint, controls, interactive, cooperativeGestures?: boolean
- projection?: MapProjection
- buildings?: MapBuildings
- onMapClick?: (position: LngLat) => void
- onMapLoad?: (map: MapLibreMap) => void
- workerUrl?: string
- transformRequest?: MapOptions["transformRequest"]
- labels?: Partial<MapLabels>
- children?: React.ReactNode

### MapMarkers (from `@once-ui-system/core/map`)
- items: readonly T[]
- renderItem?: (item: T) => React.ReactNode
- activeId?: string
- cluster?: boolean | MapClusterOptions = false
- renderCluster?: (cluster: { items: T[]; position: LngLat; zoomIn: () => void; }) => React.ReactNode
- clusterLabel?: (count: number) => string = (count) => `${count} places, zoom in`

### MapPin (from `@once-ui-system/core/map`)
- children, prefix?: React.ReactNode
- icon?: IconName
- variant?: "pill" | "icon" | "dot"
- active?: boolean = false
- tone?: MapTone
- href?: string
- onClick?: (event: React.MouseEvent<HTMLElement>) => void

### MapPopup (from `@once-ui-system/core/map`)
- position: LngLat
- children: React.ReactNode
- onClose?: () => void
- gap?: number = 40
- closeLabel?: string = Close

### MapCircle (from `@once-ui-system/core/map`)
- position: LngLat
- radius: number
- tone?: MapTone = brand
- opacity?: number = 0.2

### Column
Use instead of Flex with direction="column".

### Row
Use instead of Flex with direction="row".

### Text
Mixins: CommonProps, LeafProps, TextProps.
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

### Card
Avoid: Static panels (pricing tiers, testimonials, stats) — use Column + surface recipe
- children?: React.ReactNode
- href, className?: string
- onClick?: () => void
- fillHeight, selected?: boolean
- tint?: "brand" | "accent" | "info" | "success" | "warning" | "danger" | Schemes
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

### SegmentedControl
Extends Scroller.
- buttons: ButtonOption[]
- value, defaultValue, className?: string
- onValueChange?: ( value: string, event: React.MouseEvent<HTMLButtonElement> | undefined, details?: ChangeDetails, ) => void
- disabled, compact?: boolean = false
- fillWidth, sliding, scroll?: boolean = true
- semantics?: "tabs" | "radio" = tabs
- style?: React.CSSProperties

### Timeline
Avoid: A media editor's timeline — use Scrubber
- items: TimelineItem[]
- alignment?: "left" | "right" = left
- size?: TShirtSizes = m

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

### Skeleton
- width, height, minHeight, maxHeight?: number | StaticSpacingToken | CSSUnit
- minWidth, maxWidth?: number | SpacingToken | CSSUnit
- shape?: "line" | "circle" | "block" = line
- size?: "xl" | "l" | "m" | "s" | "xs" = m
- delay?: number
- effect?: "pulse" | "generating" = pulse
- style?: React.CSSProperties
- className?: string

### Feedback
- tone?: Tone = info
- showIcon?: boolean = true
- icon?: IconName
- title, description, className?: string
- showCloseButton?: boolean = false
- onClose?: () => void
- style?: React.CSSProperties
- children?: ReactNode

### Drawer
- open: boolean
- onClose: () => void
- side?: "left" | "right" | "top" | "bottom" = right
- size?: "s" | "m" | "l" | "full" = m
- title, description, footer, children?: ReactNode
- showClose, closeOnClickaway?: boolean = true
- closeLabel?: string = Close
- flush?: boolean = false
- initialFocusRef, returnFocusRef?: RefObject<HTMLElement | null>

### Grid
Mixins: CommonProps, DisplayProps, GridProps, SizeProps, SpacingProps, StyleProps.
- as?: ElementType
- position?: CSSProperties["position"] = relative
- scrollbar?: "default" | "minimal" = minimal
- masonry?: boolean

### Heading
Mixins: CommonProps, LeafProps, TextProps.
- wrap?: CSSProperties["textWrap"] = balance
- opacity?: Opacity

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

### VisuallyHidden
- children?: ReactNode
- focusable?: boolean = false
- className?: string
- style?: React.CSSProperties
- as?: ElementType = span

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
// type BuiltInIconName is one of these names, and only these:
// academicCap accessibility adjustments archive arrowDown arrowLeft arrowRight arrowUp arrowUpRight arrowsRightLeft aspectRatio at backward ball ban banknotes barChart beaker bell bolt book bookmark briefcase brush bug calendar camera candle car carabiner cart chat check checkBadge checkCircle checkbox chevronDoubleLeft chevronDoubleRight chevronDown chevronLeft chevronRight chevronUp chevronUpDown chevronsLeftRight clipboard close code coffee columns computer copy cpu crop cube danger dark dislike document door download drag dumbbell edit elevator enter externalLink eye eyeDropper eyeOff file filter fire flag folder food forward gift globe grid grip heading heart help hold home hourglass idCard image inbox info key language layers layout leaf lifebuoy light lightbulb like linearGauge link list lock lockOpen lockers logout mail map mapPin maximize medal megaphone menu message microphone minimize minus mobile moreHorizontal moreVertical mountains music newspaper opacity organization paperclip paragraph pause paw payment people person personAdd personRemove phone pieChart play plus presentation puzzle radialGauge redo refresh report return robot rocket ruler scent scissors screen search security send settings shoe shoppingBag sidebar skipBack skipForward smiley sofa sparkle stack stairs star starFill stop store swatch symbol table tablet tag terminal text thermometer ticket time toggle trash tree trend trendDown trendUp trophy truck tshirt tv undo upload video volume volumeOff warning washer weight wifi window wordmark world wrench zoomIn zoomOut
// type ButtonHover is one of these strings: pulse glow pixel sweep rise shine
type ButtonOption = LeafProps & { value: string; description?: ReactNode; label?: ReactNode; children?: ReactNode; horizontal?: "start" | "center" | "end" | "between"; radius?: RadiusSize; href?: string; disabled?: boolean; size?: TShirtSizes; corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"; variant?: "ghost" | "outline" | "subtle"; tone?: Tone; weight?: "default" | "strong"; rounded?: boolean; prefixIcon?: IconName; suffixIcon?: IconName; truncate?: boolean }
// type ButtonVariant is one of these strings: link ghost subtle primary secondary tertiary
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
type LegacyToast = { variant?: Tone; tone?: Tone; children?: ReactNode; message?: ReactNode; action?: ReactNode; duration?: number }
type LngLat = { [key: number]?: number }
type LogoSource = string | { light: string; dark: string; }
type MapBuildings = "flat" | "3d"
type MapClusterOptions = { radius?: number; maxZoom?: number; minPoints?: number }
type MapLabels = { map: string; zoomIn: string; zoomOut: string; unavailable: string }
type MapProjection = "globe" | "mercator"
type MapStyle = string | StyleSpecification | { light: MapStyleSource; dark: MapStyleSource; }
type MapStyleSource = string | StyleSpecification
// type MapTone is one of these strings: neutral brand accent info danger warning success
type MapViewport = { center: LngLat; zoom: number; bearing?: number; pitch?: number }
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
type RadiusNest = "4" | "8"
// type RadiusSize is one of these strings: s xl l m xs none full
// type Schemes is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
type ShadowSize = "s" | "xl" | "l" | "m" | "xs"
type SolidType = "color" | "contrast" | "inverse"
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StaticSpacingToken is one of these strings: 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StatusIndicatorScheme is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan slate sand gray rose mint dusk
type SurfaceStyle = "filled" | "translucent"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
type TextBreakpointHide = { hide?: boolean }
type TextType = "body" | "code" | "label" | "display" | "heading"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
type TextWeight = "strong" | "default" | "normal" | "medium"
type Theme = "dark" | "light" | "system"
// type ThemeSwitcherLabels: optional strings system dark light
type TimelineItem = { label?: React.ReactNode; description?: React.ReactNode; tone?: Tone; marker?: React.ReactNode; children?: React.ReactNode }
type ToastContextProps = { toasts: Toast[]; addToast: (toast: Omit<Toast, "id"> | LegacyToast) => string; removeToast: (id: string) => void }
// type Tone is one of these strings: neutral brand accent info danger warning success
type UserSelect = "text" | "auto" | "none" | "all"
```

## Gotchas

- An icon in a tinted, outlined or filled square or circle is <Icon box tone="brand" /> (box="outline"|"solid"|"gradient", shape="circle"; size sets the box, 24 to 64px), never a Row with padding, radius and background around an Icon.
- Never cast an icon name with `as IconName`: the cast compiles a name the registry does not have, and it renders nothing. Use a name from iconNames; in data, type the field as IconName ({ icon: IconName }[]) or write the literal `as const`, so the type check still runs.
- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- A Button or IconButton passed as a Dropdown trigger renders a real <button type="button"> with aria-haspopup and aria-expanded, reachable by keyboard. Pass it as trigger as is; never add type="button" or a no-op onClick, or wrap it in a focusable Row, to make it one.
- Pass a Tag's text once, as label or as children — with both, the children are dropped. Badge and Chip are Tag in 3.0.
- Timeline lays a sequence of steps down the page. For a video or audio editor's timeline — a playhead over stacked tracks of movable, trimmable blocks — use Scrubber. Do not build one out of Flex and absolute positioning.
- Write 3.0 prop names, not 1.x or 2.x ones from memory: open (not isOpen), checked (not isChecked), SegmentedControl value/onValueChange/defaultValue (not selected/onToggle/defaultSelected), Tag tone (not scheme or variant), Button tone="danger" (not variant="danger"), Text/Heading textVariant (not variant), field size/prefix/suffix/corners (not height/hasPrefix/hasSuffix/radius), Table onSelectedChange (not onSelectionChange), CodeBlock collapsible (not isCollapsible). The validator names the 3.0 prop.
- No designed logo yet: <Logo text="Acme" monogram /> sets the name in type beside a favicon-style mark (a bare shape, black or white with the theme). Never draw an icon or wordmark SVG yourself; a hand-made mark looks worse than the monogram. When the owner's SVGs exist, pass them as icon (it replaces the monogram) and wordmark (an image source, not text).
- Tag is a div by default; inside a sentence (<Text as="p">, <p>) give it as="span".
- Positions are [longitude, latitude], not [lat, lng]. Map needs a height (or fill inside a sized parent); it shadows the global Map, so import it as another name in a file that also uses new Map().
- A Button in a form that should submit it needs type="submit": with neither onClick, href nor type it renders <button type="button">, which unlike a native <button> never submits.
- Show a field's error after it is blurred or the form is submitted, never on open: keep a touched flag per field and pass errorMessage={touched.email ? errors.email : undefined}. A form or Dialog that opens with red required-field errors reads as broken.
- Built-in icons move with CSS: check, checkbox, bell, plus, the chevrons, the arrows, refresh, eye, heart, trash and menu (others ignore animate). A state icon follows active: <Icon name="chevronDown" active={open} />, <Icon name="heart" active={liked} />, <Icon name="plus" active={adding} /> (turns into a cross). Never rotate an icon with style transform. Button, IconButton and ToggleButton already move their bell, trash, refresh, eye and arrow icons on hover, and ToggleButton passes selected to heart and plus. Timing follows the theme's border; reduced motion stays still.

## Quality bar

- The Map fills the screen (fill, height="100dvh"); lists and details float over it as panels (background="surface", border, radius="l", shadow="l", position="absolute" with offsets), never a map in a card beside a table
- MapMarkers with cluster and activeId; MapPin tone carries status with a text label too; selecting in the list frames the item on the map
- Logo in the panel header; status as Tags with tone and words, urgent ones danger
- On a phone the list panel becomes a bottom sheet (s={{ … }} on the panel) or a Drawer; the map stays full-bleed
- Every view that loads data shows loading (Skeleton shaped like the content), empty (title, one line, the action that fills it), error (Feedback tone="danger" with Retry) and filled, through a typed lib/ data layer of async functions over mock data — even when the brief never mentions data
- Writes are optimistic: loading on the pressed Button, rollback plus addToast({ tone: "danger" }) when the save fails
- Filters sit in one compact row: a price or size range is one `Slider range` with min, max and the formatted values (never two Selects), type and sort a SegmentedControl or a label-less Select size="s"; no form-field labels

## Gold example

```tsx
"use client";

import {
  Button,
  Card,
  Column,
  Feedback,
  Logo,
  Row,
  SegmentedControl,
  Skeleton,
  Tag,
  Text,
  Timeline,
  useToast,
} from "@once-ui-system/core";
import {
  type LngLat,
  Map,
  MapCircle,
  MapMarkers,
  MapPin,
} from "@once-ui-system/core/map";
import { useCallback, useEffect, useState } from "react";

export type JobStatus = "open" | "assigned" | "late";
export type Job = {
  id: string;
  title: string;
  address: string;
  position: LngLat;
  status: JobStatus;
  kind: "home" | "bolt";
  radius: number;
  history: { label: string; at: string }[];
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const seed: Job[] = [
  {
    id: "j1",
    title: "Boiler service",
    address: "Andrássy út 12",
    position: [19.0583, 47.5025],
    status: "open",
    kind: "home",
    radius: 150,
    history: [{ label: "Reported", at: "08:10" }],
  },
  {
    id: "j2",
    title: "Lift inspection",
    address: "Váci utca 40",
    position: [19.0526, 47.4927],
    status: "late",
    kind: "bolt",
    radius: 120,
    history: [
      { label: "Reported", at: "07:20" },
      { label: "Due", at: "09:00" },
    ],
  },
];

export const jobs = {
  async list(): Promise<Job[]> {
    await wait(500);
    return seed;
  },
  async assign(id: string): Promise<Job> {
    await wait(700);
    const job = seed.find((j) => j.id === id);
    if (!job) throw new Error("Not found");
    return { ...job, status: "assigned" };
  },
};

const STATUS: Record<JobStatus, { label: string; tone: "brand" | "success" | "danger" }> = {
  open: { label: "Open", tone: "brand" },
  assigned: { label: "Assigned", tone: "success" },
  late: { label: "Late", tone: "danger" },
};

type Filter = "all" | JobStatus;

export function MapAppExample() {
  const { addToast } = useToast();
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [items, setItems] = useState<Job[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setState("loading");
    jobs
      .list()
      .then((data) => {
        setItems(data);
        setState("ready");
      })
      .catch(() => setState("error"));
  }, []);
  useEffect(load, [load]);

  const shown = items.filter((j) => filter === "all" || j.status === filter);
  const selected = items.find((j) => j.id === selectedId);

  const assign = async (job: Job) => {
    setSaving(true);
    setItems((list) => list.map((j) => (j.id === job.id ? { ...j, status: "assigned" } : j)));
    try {
      await jobs.assign(job.id);
    } catch {
      setItems((list) => list.map((j) => (j.id === job.id ? job : j)));
      addToast({ tone: "danger", message: `Couldn't assign ${job.title}. Try again.` });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Column fill height="100dvh">
      <Map
        fill
        bounds={shown.map((j) => j.position)}
        defaultViewport={{ center: [19.0402, 47.4979], zoom: 12 }}
      >
        <MapMarkers
          items={shown}
          activeId={selectedId ?? undefined}
          cluster
          renderItem={(job) => (
            <MapPin
              icon={job.kind}
              tone={STATUS[job.status].tone}
              active={job.id === selectedId}
              onClick={() => setSelectedId(job.id)}
              aria-label={`${job.title}, ${STATUS[job.status].label}`}
            >
              {job.id === selectedId ? job.title : undefined}
            </MapPin>
          )}
        />
        {selected && (
          <MapCircle
            position={selected.position}
            radius={selected.radius}
            tone={STATUS[selected.status].tone}
          />
        )}
      </Map>

      {/* The list floats over the map; on a phone it becomes the bottom sheet. */}
      <Column
        position="absolute"
        top="16"
        left="16"
        width="22rem"
        maxHeight="calc(100% - 2rem)"
        background="surface"
        border
        radius="l"
        shadow="l"
        overflow="hidden"
        s={{ position: "absolute", top: undefined, bottom: "0", left: "0", width: "100%" }}
      >
        <Row padding="16" gap="12" vertical="center" horizontal="between" borderBottom>
          <Logo text="Fjell Service" monogram="F" size="s" />
          <Tag label={`${items.filter((j) => j.status === "late").length} late`} tone="danger" />
        </Row>
        <Column padding="12" borderBottom>
          <SegmentedControl
            aria-label="Filter"
            compact
            value={filter}
            onValueChange={(value) => setFilter(value as Filter)}
            buttons={[
              { value: "all", label: "All" },
              { value: "open", label: "Open" },
              { value: "late", label: "Late" },
            ]}
          />
        </Column>
        <Column overflowY="auto" padding="8" gap="4">
          {state === "loading" &&
            [0, 1, 2].map((i) => <Skeleton key={i} shape="block" height={56} />)}
          {state === "error" && (
            <Feedback tone="danger" title="Jobs didn't load">
              <Button size="s" variant="secondary" label="Retry" onClick={load} />
            </Feedback>
          )}
          {state === "ready" && shown.length === 0 && (
            <Column padding="16" gap="8" horizontal="center">
              <Text textVariant="label-strong-m">
                {items.length === 0 ? "No jobs today" : "Nothing matches"}
              </Text>
              <Text textVariant="body-default-s" onBackground="neutral-weak" align="center">
                {items.length === 0
                  ? "New jobs appear here as they come in."
                  : "Try another filter."}
              </Text>
              {items.length > 0 && (
                <Button
                  size="s"
                  variant="secondary"
                  label="Show all"
                  onClick={() => setFilter("all")}
                />
              )}
            </Column>
          )}
          {state === "ready" &&
            shown.map((job) => (
              <Card
                key={job.id}
                selected={job.id === selectedId}
                fillWidth
                padding="12"
                radius="m"
                gap="12"
                vertical="center"
                horizontal="between"
                onClick={() => setSelectedId(job.id)}
              >
                <Column>
                  <Text textVariant="label-strong-s">{job.title}</Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    {job.address}
                  </Text>
                </Column>
                <Tag size="s" label={STATUS[job.status].label} tone={STATUS[job.status].tone} />
              </Card>
            ))}
        </Column>
      </Column>

      {selected && (
        <Column
          position="absolute"
          top="16"
          right="16"
          width="20rem"
          background="surface"
          border
          radius="l"
          shadow="l"
          padding="20"
          gap="16"
          s={{ hide: true }}
        >
          <Column gap="4">
            <Text textVariant="heading-strong-s">{selected.title}</Text>
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              {selected.address}
            </Text>
          </Column>
          <Timeline
            size="xs"
            items={selected.history.map((h) => ({
              label: h.label,
              description: h.at,
              tone: "brand",
            }))}
          />
          <Button
            label={selected.status === "assigned" ? "Assigned" : "Assign to me"}
            disabled={selected.status === "assigned"}
            loading={saving}
            onClick={() => assign(selected)}
          />
        </Column>
      )}
    </Column>
  );
}
```
