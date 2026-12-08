# Editor shell

A toolbar, a resizable two-pane split (layers and canvas), a fixed inspector pane beside it and a timeline spanning all three — video editor, page builder, diff view

This file is complete: the rules, the props, mixins and types of every component below, their gotchas, the quality bar and a gold example. It is the one bundle you read: a second one doubles what every later turn re-sends. For a component it lacks, read `ai/components/<Name>.md`, in the same step as this file; the other screens of such an app usually need `SegmentedControl` and `ProgressBar`. Never open `ai/tooling/`. Put every file you write in your final reply.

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
| `MediaUpload` | `@once-ui-system/core/media` (needs `compressorjs`) |
| `MediaAudioPlayer`, `MediaVideoPlayer`, `Scrubber`, `CompareImage` | `@once-ui-system/core/media` |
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

### Column
Use instead of Flex with direction="column".

### Row
Use instead of Flex with direction="row".

### SplitView
- leftPanel, rightPanel: ReactNode
- labels?: { left: string; right: string }
- collapseBelow?: BreakpointKey | false = s
- defaultPanel?: "left" | "right" = left
- defaultSplit?: number = 0.3
- minSplit?: number = 0.2
- maxSplit?: number = 0.8

### Scrubber (from `@once-ui-system/core/media`)
- duration, value: number
- onValueChange: (time: number) => void
- tracks?: ScrubberTrack[] = []
- selected?: string | null = null
- onSelectedChange?: (blockId: string | null) => void
- onBlockChange?: (trackId: string, blockId: string, next: { start: number; end: number }) => void
- onGestureStart?: () => void
- onBlockContextMenu?: (event: React.MouseEvent, trackId: string, blockId: string) => void
- showTime?: boolean = true
- formatTime?: (time: number) => string = defaultFormatTime
- step, zoom?: number
- ruler?: boolean = false
- labelWidth?: string = 8rem
- markers?: ScrubberMarker[] = []
- snap?: boolean | number = false
- defaultZoom?: number = 1
- onZoomChange?: (zoom: number) => void
- maxZoom?: number = 40
- range?: ScrubberRange | null = null
- onRangeChange?: (range: ScrubberRange | null) => void
- renderPreview?: (time: number) => React.ReactNode

### ScrubberWaveform (from `@once-ui-system/core/media`)
- peaks: number[] = []
- tone?: Tone = brand

### ToggleButton
Mixins: LeafProps.
- label, children?: ReactNode
- selected, rounded, disabled?: boolean = false
- variant?: "ghost" | "outline" | "subtle" = ghost
- tone?: Tone = neutral
- size?: TShirtSizes
- radius?: RadiusSize
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- horizontal?: "start" | "center" | "end" | "between" = center
- weight?: "default" | "strong" = default
- truncate?: boolean
- prefixIcon, suffixIcon?: IconName
- href?: string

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

### Text
Mixins: CommonProps, LeafProps, TextProps.
- opacity?: Opacity

### Media
Avoid: Raw img elements
- aspectRatio?: string = original
- height?: number | CSSUnit
- alt?: string = ""
- loading, enlarge, unoptimized, stretch, sound, controls?: boolean = false
- objectFit?: CSSProperties["objectFit"] = cover
- src: string
- sizes?: string | number = 100vw
- priority?: boolean
- caption?: ReactNode
- fillWidth, loop, autoplay?: boolean = true
- style?: CSSProperties
- className?: string

### MediaVideoPlayer (from `@once-ui-system/core/media`)
- src: string
- autoplay, loop?: boolean = false
- muted?: boolean = true
- objectFit?: CSSProperties["objectFit"] = cover
- className?: string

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
type BreakpointKey = "s" | "xl" | "l" | "m" | "xs"
// type BuiltInIconName is one of these names, and only these:
// academicCap accessibility adjustments archive arrowDown arrowLeft arrowRight arrowUp arrowUpRight arrowsRightLeft aspectRatio at backward ball ban banknotes barChart beaker bell bolt book bookmark briefcase brush bug calendar camera candle car carabiner cart chat check checkBadge checkCircle checkbox chevronDoubleLeft chevronDoubleRight chevronDown chevronLeft chevronRight chevronUp chevronUpDown chevronsLeftRight clipboard close code coffee columns computer copy cpu crop cube danger dark dislike document door download drag dumbbell edit elevator enter externalLink eye eyeDropper eyeOff file filter fire flag folder food forward gift globe grid grip heading heart help hold home hourglass idCard image inbox info key language layers layout leaf lifebuoy light lightbulb like linearGauge link list lock lockOpen lockers logout mail map mapPin maximize medal megaphone menu message microphone minimize minus mobile moreHorizontal moreVertical mountains music newspaper opacity organization paperclip paragraph pause paw payment people person personAdd personRemove phone pieChart play plus presentation puzzle radialGauge redo refresh report return robot rocket ruler scent scissors screen search security send settings shoe shoppingBag sidebar skipBack skipForward smiley sofa sparkle stack stairs star starFill stop store swatch symbol table tablet tag terminal text thermometer ticket time toggle trash tree trend trendDown trendUp trophy truck tshirt tv undo upload video volume volumeOff warning washer weight wifi window wordmark world wrench zoomIn zoomOut
// type ButtonHover is one of these strings: pulse glow pixel sweep rise shine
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
type LogoSource = string | { light: string; dark: string; }
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
type RadiusNest = "4" | "8"
// type RadiusSize is one of these strings: s xl l m xs none full
type ScrubberBlock = { id: string; start: number; end: number; label?: React.ReactNode; meta?: React.ReactNode; tone?: Tone; locked?: boolean; variant?: "solid" | "gap"; badge?: React.ReactNode; content?: React.ReactNode; highlight?: boolean; description?: string }
type ScrubberMarker = { id: string; time: number; label?: string; tone?: Tone }
type ScrubberRange = { start: number; end: number }
type ScrubberTrack = { id: string; blocks: ScrubberBlock[]; height?: SpacingToken; tone?: Tone; movable?: boolean; resizable?: boolean; onAdd?: (time: number) => void; label?: React.ReactNode; controls?: React.ReactNode }
type ShadowSize = "s" | "xl" | "l" | "m" | "xs"
type SolidType = "color" | "contrast" | "inverse"
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StaticSpacingToken is one of these strings: 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
type SurfaceStyle = "filled" | "translucent"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
type TextBreakpointHide = { hide?: boolean }
type TextType = "body" | "code" | "label" | "display" | "heading"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
type TextWeight = "strong" | "default" | "normal" | "medium"
type Theme = "dark" | "light" | "system"
// type ThemeSwitcherLabels: optional strings system dark light
type ToastContextProps = { toasts: Toast[]; addToast: (toast: Omit<Toast, "id"> | LegacyToast) => string; removeToast: (id: string) => void }
// type Tone is one of these strings: neutral brand accent info danger warning success
type UserSelect = "text" | "auto" | "none" | "all"
```

## Gotchas

- Timeline lays a sequence of steps down the page. For a video or audio editor's timeline — a playhead over stacked tracks of movable, trimmable blocks — use Scrubber. Do not build one out of Flex and absolute positioning.
- An icon in a tinted, outlined or filled square or circle is <Icon box tone="brand" /> (box="outline"|"solid"|"gradient", shape="circle"; size sets the box, 24 to 64px), never a Row with padding, radius and background around an Icon.
- Never cast an icon name with `as IconName`: the cast compiles a name the registry does not have, and it renders nothing. Use a name from iconNames; in data, type the field as IconName ({ icon: IconName }[]) or write the literal `as const`, so the type check still runs.
- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- A Button or IconButton passed as a Dropdown trigger renders a real <button type="button"> with aria-haspopup and aria-expanded, reachable by keyboard. Pass it as trigger as is; never add type="button" or a no-op onClick, or wrap it in a focusable Row, to make it one.
- Pass a Tag's text once, as label or as children — with both, the children are dropped. Badge and Chip are Tag in 3.0.
- Write 3.0 prop names, not 1.x or 2.x ones from memory: open (not isOpen), checked (not isChecked), SegmentedControl value/onValueChange/defaultValue (not selected/onToggle/defaultSelected), Tag tone (not scheme or variant), Button tone="danger" (not variant="danger"), Text/Heading textVariant (not variant), field size/prefix/suffix/corners (not height/hasPrefix/hasSuffix/radius), Table onSelectedChange (not onSelectionChange), CodeBlock collapsible (not isCollapsible). The validator names the 3.0 prop.
- No designed logo yet: <Logo text="Acme" monogram /> sets the name in type beside a favicon-style mark (a bare shape, black or white with the theme). Never draw an icon or wordmark SVG yourself; a hand-made mark looks worse than the monogram. When the owner's SVGs exist, pass them as icon (it replaces the monogram) and wordmark (an image source, not text).
- Tag is a div by default; inside a sentence (<Text as="p">, <p>) give it as="span".
- A Button in a form that should submit it needs type="submit": with neither onClick, href nor type it renders <button type="button">, which unlike a native <button> never submits.
- Show a field's error after it is blurred or the form is submitted, never on open: keep a touched flag per field and pass errorMessage={touched.email ? errors.email : undefined}. A form or Dialog that opens with red required-field errors reads as broken.
- Built-in icons move with CSS: check, checkbox, bell, plus, the chevrons, the arrows, refresh, eye, heart, trash and menu (others ignore animate). A state icon follows active: <Icon name="chevronDown" active={open} />, <Icon name="heart" active={liked} />, <Icon name="plus" active={adding} /> (turns into a cross). Never rotate an icon with style transform. Button, IconButton and ToggleButton already move their bell, trash, refresh, eye and arrow icons on hover, and ToggleButton passes selected to heart and plus. Timing follows the theme's border; reduced motion stays still.

## Quality bar

- The shell takes the viewport (height="100dvh", never 100vh) and each pane scrolls on its own; the row of panes is flex={1} minHeight={0}, never fill, which is 100% of the shell and pushes the timeline off the bottom
- The whole shell is white: the root and every pane (media, canvas, inspector, timeline) background="surface", split by one border per edge; never a grey or tinted pane
- overflowY="auto" on each SplitView panel, never on the SplitView; set labels so the tabs it collapses into below collapseBelow are named, and defaultPanel="right" so a phone opens on the canvas, not the layer list; an inspector is a third pane beside the SplitView (width="18rem", the SplitView flex={1}), a Drawer below m opened from a header IconButton, never a tab on desktop
- A clip wears its source's tone, the same tone as that source's dot in the media list (brand, info, accent, success, warning; a second cut of one file matches the first); never neutral, so titles and audio wear a colour too, and never one tone for a whole track of different files; the label is the clip name and meta its one quiet detail (scale, size, gain) on a track height="48"; badge only for a speed or count, never the detail meta carries
- Media rows are ToggleButton size="l" fillWidth horizontal="start" in a Column gap="8", so names line up on the left and rows breathe; the name is label-strong-s, its kind and use one quiet line under it; each row's Icon box takes its source's tone, the tone its clips wear
- Scrubber is a sibling of the SplitView, spanning every pane, with ruler on and every track named (label: "Video", "Titles", "Music"); a track's mute and lock IconButtons go in its controls, not its label, so they line up in one column at the end, with labelWidth="10rem" so names never truncate; onGestureStart pauses playback; an audio block draws its sound as content: ScrubberWaveform
- The canvas is a stage, not a blank pane: the picture framed at its aspect ratio (aspectRatio="16/9", radius, border) on the pane's own white surface (no grey or tinted stage); the stage pane pads all four sides (padding="24") so the picture never touches the header; one transport row under it (play, step, timecode / duration) is the only place the timecode shows: nothing over the picture, no level or track chips under the transport
- Nothing selected is a designed state: an Icon box, a title and one line saying what to select. With a selection, labelled sections (label-default-xs neutral-weak headings) of facts in a Grid, values in code type
- The header leads with the product's symbol only (no wordmark), then names the project and its format in neutral-weak beside it ("1920 × 1080 · 30 fps · 0:30", hidden below s); IconButtons with tooltips; one primary action (Export) at most; borderBottom
- Every view that loads data shows loading (Skeleton shaped like the content), empty (title, one line, the action that fills it), error (Feedback tone="danger" with Retry) and filled, through a typed lib/ data layer of async functions over mock data — even when the brief never mentions data
- Writes are optimistic: loading on the pressed Button, rollback plus addToast({ tone: "danger" }) when the save fails

## Layout shell

### 3. Editor shell

Two panes, an inspector and a timeline — the shape of a video editor, a page
builder, a diff view. The `editor` bundle's gold example is the whole page
around it: toolbar, layer list, canvas, inspector and a working timeline.

```tsx
<Column fill>
  <Row fillWidth flex={1} minHeight={0}>
    <SplitView
      flex={1}
      leftPanel={<Column fill overflowY="auto">{/* layers, blocks, files */}</Column>}
      rightPanel={<Column fill overflowY="auto">{/* canvas, preview */}</Column>}
      defaultSplit={0.28}
      minSplit={0.2}
      maxSplit={0.6}
      collapseBelow="s"
      defaultPanel="right"
      labels={{ left: "Layers", right: "Canvas" }}
    />
    <Column width="18rem" overflowY="auto" borderLeft m={{ hide: true }}>
      {/* inspector; below m, a Drawer */}
    </Column>
  </Row>
  <Scrubber
    duration={duration}
    value={time}
    onValueChange={setTime}
    tracks={tracks}
    ruler
    onGestureStart={pause}
  />
</Column>
```

- **The panes' row is `flex={1} minHeight={0}`, not `fill`.** `fill` is 100% of
  the shell, so the header and timeline push past the viewport and the
  timeline's last track falls off the bottom.
- **`overflowY="auto"` on each panel, not on the SplitView.** The divider needs
  the container to stay put while the panes scroll independently.
- **`collapseBelow` + `labels`.** Below the breakpoint the split becomes tabs, and
  `labels` is what they say. Without it the tabs are unlabelled. `defaultPanel="right"`
  opens a phone on the canvas, the work, rather than the layer list.
- **`onGestureStart` pauses playback.** Scrubbing while playing fights the
  playhead — the drag sets a time, playback immediately moves it.
- **A third pane sits beside the SplitView, not in a tab.** SplitView splits
  two; the inspector is a `width="18rem"` Column (a string: `width={18}` is
  18 px) and the SplitView takes `flex={1}`, the rest. `fill` there would claim
  100% and squeeze the inspector. Below `m` it hides and opens in a `Drawer`.
- **The timeline is a sibling of the split, not inside it.** It spans every pane,
  and putting it in one makes the divider drag it.

## Gold example

```tsx
"use client";

import {
  Button,
  Column,
  Drawer,
  Feedback,
  Grid,
  Icon,
  IconButton,
  Row,
  Skeleton,
  SplitView,
  Text,
  ToggleButton,
  useToast,
} from "@once-ui-system/core";
import { Scrubber, ScrubberWaveform } from "@once-ui-system/core/media";
import { useCallback, useEffect, useState } from "react";

type Track = NonNullable<React.ComponentProps<typeof Scrubber>["tracks"]>[number];
type Block = Track["blocks"][number];

const DURATION = 30_000;
const FORMAT = "1920 × 1080 · 30 fps";

const peaks = Array.from({ length: 120 }, (_, i) => 0.3 + 0.6 * Math.abs(Math.sin(i * 0.37)));

const sampleTracks: Track[] = [
  {
    id: "video",
    label: "Video",
    height: "48",
    movable: true,
    resizable: true,
    blocks: [
      { id: "intro", start: 0, end: 6000, label: "Intro", meta: "drone.mp4 · 100%", tone: "info" },
      {
        id: "demo",
        start: 6000,
        end: 22000,
        label: "Demo",
        meta: "demo.mp4 · 100%",
        tone: "accent",
      },
      {
        id: "outro",
        start: 22000,
        end: 30000,
        label: "Outro",
        meta: "logo.mov · 100%",
        tone: "warning",
      },
    ],
  },
  {
    id: "titles",
    label: "Titles",
    tone: "brand",
    movable: true,
    resizable: true,
    blocks: [{ id: "title", start: 1000, end: 5000, label: "Title card" }],
  }, /* …1 more like these */,
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
export const project = {
  async load(): Promise<Track[]> {
    await wait(500);
    return sampleTracks;
  },
  async save(tracks: Track[]): Promise<void> {
    await wait(300);
    if (!tracks) throw new Error("Nothing to save");
  },
};

function timecode(ms: number) {
  const seconds = ms / 1000;
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
}

function Inspector({ block }: { block?: Block }) {
  if (!block) {
    return (
      <Column fill center padding="24" gap="12" align="center">
        <Icon name="video" box tone="neutral" size="l" />
        <Text textVariant="label-strong-s">Nothing selected</Text>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          Select a clip on the timeline to trim it and see its details.
        </Text>
      </Column>
    );
  }
  const facts = [
    ["Start", timecode(block.start)],
    ["End", timecode(block.end)],
    ["Length", timecode(block.end - block.start)],
    ["Locked", block.locked ? "Yes" : "No"],
  ];
  return (
    <Column fillWidth padding="16" gap="24">
      <Column gap="4">
        <Text textVariant="label-default-xs" onBackground="neutral-weak">
          Clip
        </Text>
        <Text textVariant="heading-strong-s">{block.label}</Text>
      </Column>
      <Column gap="8">
        <Text textVariant="label-default-xs" onBackground="neutral-weak">
          Timing
        </Text>
        <Grid columns="2" gap="8">
          {facts.map(([name, value]) => (
            <Column key={name} gap="4">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                {name}
              </Text>
              <Text textVariant="code-default-s">{value}</Text>
            </Column>
          ))}
        </Grid>
      </Column>
    </Column>
  );
}

export function EditorExample() {
  const { addToast } = useToast();
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const load = useCallback(() => {
    setStatus("loading");
    project
      .load()
      .then((loaded) => {
        setTracks(loaded);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);
  useEffect(load, [load]);

  const change = (next: Track[]) => {
    const before = tracks;
    setTracks(next);
    project.save(next).catch(() => {
      setTracks(before);
      addToast({ tone: "danger", message: "Couldn't save that change." });
    });
  };

  const blocks = tracks.flatMap((track) => track.blocks);

  if (status === "loading") {
    return (
      <Column fillWidth height="100dvh" padding="12" gap="12">
        <Skeleton shape="block" height={40} />
        <Row fill gap="12">
          <Skeleton shape="block" width="16rem" s={{ hide: true }} />
          <Skeleton shape="block" fill />
        </Row>
        <Skeleton shape="block" height={128} />
      </Column>
    );
  }
  if (status === "error") {
    return (
      <Column fillWidth height="100dvh" center padding="24">
        <Feedback tone="danger" title="The project didn't open">
          <Button size="s" variant="secondary" label="Retry" onClick={load} />
        </Feedback>
      </Column>
    );
  }
  const current = blocks.find((block) => block.id === selected);

  return (
    <Column fillWidth height="100dvh" background="surface">
      {/* Header: what this is (name and format), transport, one primary action. */}
      <Row
        fillWidth
        horizontal="between"
        vertical="center"
        gap="16"
        paddingX="12"
        paddingY="8"
        borderBottom
      >
        <Row gap="12" vertical="center" minWidth={0}>
          {/* The product's symbol only: the project, not the brand, is the title. */}
          <Icon name="video" size="m" onBackground="neutral-strong" />
          <Column minWidth={0}>
            <Text textVariant="label-strong-s" truncate>
              Launch film
            </Text>
            <Text textVariant="body-default-xs" onBackground="neutral-weak" s={{ hide: true }}>
              {FORMAT} · {timecode(DURATION)}
            </Text>
          </Column>
        </Row>
        <Row gap="4" vertical="center">
          <IconButton
            icon={playing ? "pause" : "play"}
            variant="secondary"
            tooltip={playing ? "Pause" : "Play"}
            onClick={() => setPlaying(!playing)}
          />
          <Row m={{ hide: false }} hide>
            <IconButton
              icon="settings"
              variant="tertiary"
              tooltip="Inspector"
              onClick={() => setInspectorOpen(true)}
            />
          </Row>
          <Button size="s" prefixIcon="download" label="Export" />
        </Row>
      </Row>

      {/* SplitView splits two panes; the inspector is a third, fixed one beside it.
          flex={1} with minHeight={0}, not fill: fill is 100% of the shell and
          would push the timeline off the bottom. */}
      <Row fillWidth flex={1} minHeight={0}>
        <SplitView
          flex={1}
          defaultSplit={0.24}
          minSplit={0.16}
          maxSplit={0.5}
          collapseBelow="s"
          defaultPanel="right"
          labels={{ left: "Clips", right: "Preview" }}
          leftPanel={
            <Column fill overflowY="auto" padding="8" gap="8">
              <Column paddingX="8" paddingY="8">
                <Text textVariant="label-default-xs" onBackground="neutral-weak">
                  Clips
                </Text>
              </Column>
              {blocks.length === 0 && (
                <Column padding="16" gap="8">
                  <Text textVariant="label-strong-s">No clips yet</Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    Add a clip to start the timeline.
                  </Text>
                  <Button size="s" variant="secondary" prefixIcon="plus" label="Add clip" />
                </Column>
              )}
              {blocks.map((block) => (
                <ToggleButton
                  key={block.id}
                  size="l"
                  fillWidth
                  horizontal="start"
                  selected={block.id === selected}
                  onClick={() => setSelected(block.id)}
                >
                  <Row fillWidth horizontal="between" vertical="center" gap="8">
                    <Column minWidth={0} horizontal="start">
                      <Text textVariant="label-strong-s" truncate>
                        {block.label}
                      </Text>
                      {block.meta && (
                        <Text textVariant="body-default-xs" onBackground="neutral-weak" truncate>
                          {block.meta}
                        </Text>
                      )}
                    </Column>
                    <Text textVariant="code-default-xs" onBackground="neutral-weak">
                      {timecode(block.end - block.start)}
                    </Text>
                  </Row>
                </ToggleButton>
              ))}
            </Column>
          }
          rightPanel={
            /* The stage: the picture framed at its aspect ratio, one transport row under it. */
            <Column fill overflowY="auto" padding="24" gap="12" center>
              <Column
                maxWidth="48rem"
                aspectRatio="16/9"
                radius="l"
                border
                background="gradient"
                overflow="hidden"
                center
              >
                <Text textVariant="heading-strong-m" onSolid="brand-strong">
                  {current ? current.label : "Launch film"}
                </Text>
              </Column>
              <Text textVariant="code-default-s" onBackground="neutral-weak">
                {timecode(time)} / {timecode(DURATION)}
              </Text>
            </Column>
          }
        />
        <Column width="18rem" overflowY="auto" borderLeft m={{ hide: true }}>
          <Inspector block={current} />
        </Column>
      </Row>

      <Drawer open={inspectorOpen} onClose={() => setInspectorOpen(false)} title="Inspector">
        <Inspector block={current} />
      </Drawer>

      {/* The timeline spans every pane: a ruler over named tracks. */}
      <Column fillWidth paddingX="12" paddingY="8" borderTop>
        <Scrubber
          duration={DURATION}
          value={time}
          onValueChange={setTime}
          tracks={tracks}
          ruler
          labelWidth="10rem"
          selected={selected}
          onSelectedChange={setSelected}
          onGestureStart={() => setPlaying(false)}
          onBlockChange={(trackId, blockId, next) =>
            change(
              tracks.map((track) =>
                track.id !== trackId
                  ? track
                  : {
                      ...track,
                      blocks: track.blocks.map((block) =>
                        block.id === blockId ? { ...block, ...next } : block,
                      ),
                    },
              ),
            )
          }
        />
      </Column>
    </Column>
  );
}
```
