# Settings page

Vertical section tabs, profile form, settings rows with one control each, grouped sub-settings, danger zone

This file is complete: the rules, the props, mixins and types of every component below, their gotchas, the quality bar and a gold example. It is the one bundle you read: a second one doubles what every later turn re-sends. For a component it lacks, read `ai/components/<Name>.md`, in the same step as this file; the other screens of such an app usually need `SegmentedControl` and `Textarea`. Never open `ai/tooling/`. Put every file you write in your final reply.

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

### Tabs
Avoid: Tabs that change the URL: use PageTabs
- value, defaultValue?: string
- onValueChange?: (value: string, details?: ChangeDetails) => void
- orientation?: "horizontal" | "vertical" = horizontal
- activation?: "automatic" | "manual" = automatic
- children?: ReactNode

### TabList
- children?: ReactNode

### Tab
Extends ToggleButton.
Mixins: LeafProps.
- value: string
- children?: ReactNode
- disabled?: boolean = false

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

### TabPanel
- value: string
- keepMounted?: boolean = false
- children?: ReactNode

### Form
- density?: "stacked" | "tight" | "spacious" = tight
- columns?: FormColumns
- size?: FieldSize
- as?: "div" | "form" = div
- onSubmit?: (event: React.FormEvent<HTMLFormElement>) => unknown
- noValidate, pending?: boolean
- method?: "get" | "post" | "dialog"
- className?: string
- style?: React.CSSProperties
- children?: React.ReactNode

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

### Select
Extends Input, Dropdown.
Mixins: LeafProps.
- options: SelectOptionType[]
- value, defaultValue?: string | string[]
- onValueChange?: (value: string | string[], details?: ChangeDetails) => void
- open?: boolean
- defaultOpen, alignSelected, searchable, multiple?: boolean = false
- onOpenChange?: (open: boolean) => void
- emptyState?: ReactNode = No results
- placement?: Placement
- labels?: SelectLabels
- fillWidth?: boolean = true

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

### Setting
- label, description, info?: React.ReactNode
- controlWidth, axisWidth?: number | CSSUnit
- children, control?: ReactNode
- variant?: "default" | "pill"
- axes?: { label: React.ReactNode; control: React.ReactNode }[]
- open?: boolean

### Tooltip
- label, content, children?: ReactNode
- size?: React.ComponentProps<typeof Icon>["size"]
- placement?: Placement
- delay?: number
- prefixIcon, suffixIcon?: IconName
- className?: string
- style?: React.CSSProperties

### Switch
Mixins: LeafProps.
- size?: TShirtSizes
- error, auto, checked, disabled?: boolean
- errorMessage?: ReactNode
- label, description?: React.ReactNode
- id, name, value?: string
- iconButtonProps?: IconButtonProps
- defaultChecked, loading, reverse?: boolean = false
- onCheckedChange?: (checked: boolean, details?: ChangeDetails) => void

### Slider
Mixins: LeafProps.
- range, haptics?: boolean
- value, defaultValue?: number | [number, number]
- origin, minDistance?: number
- onValueChange?: ((value: number, details?: ChangeDetails) => void) | ((value: [number, number], details?: ChangeDetails) => void)
- onValueCommit?: (value: number) => void
- formatValue?: (value: number) => string
- min?: number = 0
- max?: number = 100
- step?: number = 1
- label?: string
- showValue, disabled, error?: boolean = false
- errorMessage?: ReactNode
- size?: TShirtSizes
- variant?: "default" | "row" | "inline"
- tone?: Tone
- thumbLabels?: [string, string]

### NumberInput
Extends Input.
Mixins: LeafProps.
- value, defaultValue, min, max, padStart?: number
- onValueChange?: (value: number, details?: ChangeDetails) => void
- step?: number = 1

### Checkbox
Mixins: LeafProps.
- size?: TShirtSizes
- error, disabled, auto, checked?: boolean
- errorMessage?: ReactNode
- label, description?: React.ReactNode
- id?: string
- iconButtonProps?: IconButtonProps
- defaultChecked, indeterminate?: boolean = false
- onCheckedChange?: (checked: boolean, details?: ChangeDetails) => void
- hoverable?: boolean = true

### MediaUpload (from `@once-ui-system/core/media`)
- onFileUpload?: (file: File) => Promise<void>
- compress, pasteToUpload?: boolean = true
- aspectRatio?: string = 16 / 9
- className?: string
- style?: React.CSSProperties
- defaultPreviewImage?: string | null = null
- emptyState?: React.ReactNode = Drag and drop or click to browse
- quality?: number = 0.8
- sizes?: string | number
- children?: React.ReactNode
- convertTypes?: string[] = ["image/png", "image/webp", "image/jpg"]
- resizeMaxWidth, resizeMaxHeight?: number = 1920
- resizeWidth, resizeHeight?: number = 1200
- loading?: boolean = false
- accept?: string = image/*

### Avatar
Mixins: LeafProps.
- size?: TShirtSizes | number | CSSUnit = m
- value, src?: string
- unoptimized, loading, empty?: boolean
- icon?: IconName
- statusIndicator?: { scheme: StatusIndicatorScheme; tone?: undefined } | { tone: Tone; scheme?: undefined }
- style?: CSSProperties = {}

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
- tableRef?: React.Ref<TableHandle>
- hoverable?: boolean = true
- phoneLayout?: "list" | "scroll" = list
- labels?: Partial<TableLabels>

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

### Grid
Mixins: CommonProps, DisplayProps, GridProps, SizeProps, SpacingProps, StyleProps.
- as?: ElementType
- position?: CSSProperties["position"] = relative
- scrollbar?: "default" | "minimal" = minimal
- masonry?: boolean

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
- letterSpacing?: LetterSpacing | CSSUnit
- uppercase, truncate?: boolean
- maxWidth?: number | SpacingToken | CSSUnit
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
type Breakpoint = "s" | "xl" | "l" | "m" | "xs"
type BreakpointKey = "s" | "xl" | "l" | "m" | "xs"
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
type ColumnHide = Partial<Record<BreakpointKey, boolean>>
type CursorPresetValue = "rounded" | "dot" | "system" | "soft"
type Drag = { kind: "create"; dayIndex: number; anchor: number; current: number; } | { kind: "move" | "resize"; event: E; startX: number; startY: number; grab: number; duration: number; dayIndex: number; top: number; bottom: number; moved: boolean; }
// type FieldSize is one of these strings: s xl l m xs xxs
// type FlexBreakpointProps: an object of these Flex props, all optional (padding* is padding, paddingX, paddingTop and the rest):
// center style direction horizontal vertical wrap flex textVariant background solid border* radius shadow padding* margin* gap top right bottom left width height maxWidth minWidth minHeight maxHeight fit* fill* aspectRatio onBackground onSolid align hide pointerEvents position overflow* scrollbar transition opacity zIndex
// type FlexValue is one of these strings: 0 1 2 3 4 8 12 5 6 7 9 10 11
type FormColumns = number | Partial<Record<Breakpoint, number>>
// type GridBreakpointProps: an object of these Grid props, all optional (padding* is padding, paddingX, paddingTop and the rest):
// style textVariant background solid border* radius shadow padding* margin* gap top right bottom left width height maxWidth minWidth minHeight maxHeight fit* fill* aspectRatio onBackground onSolid align hide pointerEvents position overflow* scrollbar transition opacity zIndex columns rows
// type GridSize is one of these strings: 1 2 3 4 8 12 5 6 7 9 10 11
type IconButtonProps = IconButton props
type IconMotionTrigger = "in" | "hover" | "active"
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type LegacyToast = { variant?: Tone; tone?: Tone; children?: ReactNode; message?: ReactNode; action?: ReactNode; duration?: number }
// type LetterSpacing is one of these strings: normal tighter tight wide wider widest
type LogoSource = string | { light: string; dark: string; }
type NavigationLayout = "grid" | "row" | "column"
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
type OptionProps = Option props
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
type RadiusNest = "4" | "8"
// type RadiusSize is one of these strings: s xl l m xs none full
type ScrollBehavior = "auto" | "instant" | "smooth"
// type SelectLabels: optional strings search clear
type SelectOptionType = Omit<OptionProps, "selected">
type ShadowSize = "s" | "xl" | "l" | "m" | "xs"
type SolidType = "color" | "contrast" | "inverse"
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StaticSpacingToken is one of these strings: 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type StatusIndicatorScheme is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan slate sand gray rose mint dusk
type SurfaceStyle = "glass" | "filled" | "translucent"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
type TableAction = { icon: string; label?: string; tooltip?: string; variant?: "primary" | "secondary" | "tertiary" | "ghost"; tone?: Tone; onClick: (row: unknown, index: number) => void; disabled?: (row: unknown, index: number) => boolean }
type TableColumn = { key: string; header: ReactNode; cell?: (row: T, index: number) => ReactNode; sortable?: boolean; sort?: (a: T, b: T) => number; align?: "left" | "center" | "right"; width?: string; label?: string; filter?: TableColumnFilter<T>; hide?: ColumnHide; edit?: TableColumnEdit<T>; phone?: TablePhoneRole }
type TableColumnEdit = { onCommit: (row: T, value: string, index: number) => void; value?: (row: T) => string; type?: "text" | "number"; disabled?: (row: T, index: number) => boolean }
type TableColumnFilter = { options: { value: string; label: ReactNode }[]; multiple?: boolean; match?: (row: T, value: TableFilterValue) => boolean }
type TableFilterValue = string | string[]
type TableFilters = { [key: string]?: TableFilterValue }
type TableHandle = { scrollToRow: ( id: string, options?: { align?: VirtualAlign; behavior?: ScrollBehavior }, ) => boolean }
type TableLabels = { selectAll: string; selectRow: string; pagination: string; search: string; actions: string; filterAll: string; columns: string; noResults: string; noResultsHint: string; clearFilters: string; results: (count: number) => string; edit: string; sortBy: string; sortNone: string; ascending: string; descending: string; previous: string; next: string; first: string; last: string; perPage: string }
type TablePhoneRole = "meta" | "title" | "hide" | "subtitle" | "trailing"
type TableQuery = { page: number; perPage: number; sort: TableSort | null; search: string; filters: TableFilters }
type TableSort = { key: string; direction: "asc" | "desc" }
type TextBreakpointHide = { hide?: boolean }
type TextType = "body" | "code" | "label" | "display" | "heading"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
type TextWeight = "strong" | "default" | "normal" | "medium"
type Theme = "dark" | "light" | "system"
// type ThemeSwitcherLabels: optional strings system dark light
type ToastContextProps = { toasts: Toast[]; addToast: (toast: Omit<Toast, "id"> | LegacyToast) => string; removeToast: (id: string) => void }
// type Tone is one of these strings: neutral brand accent info danger warning success
type UserSelect = "text" | "auto" | "none" | "all"
type VirtualAlign = "center" | "end" | "auto" | "start"
```

## Gotchas

- A form value is a Select with label, value and onValueChange: it closes on pick (a multiple Select stays open while picking) and draws its own chevron (a suffix you pass replaces it); never rebuild it from Dropdown and Options. A toolbar sort, filter or action picker is not a form value: use a Dropdown with Options behind a secondary Button with suffixIcon="chevronDown" that names the current choice.
- NumberInput follows its value prop after mount (an undo, a reset, a change made elsewhere) without rewriting what the user is typing. Pass value and onValueChange; never remount it with a key to push a new value in.
- Show a field's error after blur or submit, never on open. useForm does it: <Field {...form.field("email")}><Input {...form.control("email")} /></Field>, <Form as="form" noValidate onSubmit={form.handleSubmit}>, <FormErrorSummary errors={form.summary} />.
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
- Built-in icons move with CSS: check, checkbox, bell, plus, the chevrons, the arrows, refresh, eye, heart, trash and menu (others ignore animate). A state icon follows active: <Icon name="chevronDown" active={open} />, <Icon name="heart" active={liked} />, <Icon name="plus" active={adding} /> (turns into a cross). Never rotate an icon with style transform. Button, IconButton and ToggleButton already move their bell, trash, refresh, eye and arrow icons on hover, and ToggleButton passes selected to heart and plus. Timing follows the theme's border; reduced motion stays still.
- tooltip= names a control briefly, not on phones. A sentence is <Tooltip content={hint} />; more, a HoverCard.

## Quality bar

- Tabs orientation="vertical" with s={{ direction: "column" }} (and the TabList s={{ direction: "row" }}), one TabPanel per section, keepMounted on a form panel. Sections that are routes use NavItem href instead
- One Setting per control — label and description left, control right. A list of Settings needs no surface around it
- Setting with a header control and open={enabled}, so sub-settings sit inside its box; Setting axes={…} for X/Y pairs
- info on a Setting (a Tooltip with content and no children: an info icon) instead of a description line that is only needed once
- Profile fields in a Form (columns per breakpoint), not hand-spaced Columns
- background="surface" border radius="l" padding="24"
- border="danger-alpha-medium" on danger actions only
- Every view that loads data shows loading (Skeleton shaped like the content), empty (EmptyState with the action that fills it), error (EmptyState kind="error" with Retry) and filled, through a typed lib/ data layer of async functions over mock data — even when the brief never mentions data error.tsx and not-found.tsx: EmptyState kind="error" or "notFound", size="l".
- Writes are optimistic: loading on the pressed Button, rollback plus addToast({ tone: "danger" }) when the save fails
- Every control has a name: label, or aria-label repeating the Setting row's label (npx -p @once-ui-system/core once-ui-validate-ai-code reports a11y.name). Then createAgent() from @once-ui-system/core/agent lists each setting by name and one act call can change them all. data-agent-confirm on destructive buttons, data-agent-secret on API keys and tokens

## Gold example

```tsx
"use client";

import {
  Avatar,
  Button,
  Column,
  Form,
  Heading,
  Input,
  NumberInput,
  Row,
  Select,
  Setting,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  useToast,
} from "@once-ui-system/core";
import { useState } from "react";

export function SettingsExample() {
  const { addToast } = useToast();
  const [timezone, setTimezone] = useState("utc");
  const [updates, setUpdates] = useState(true);
  const [digest, setDigest] = useState(true);
  const [digestHour, setDigestHour] = useState(9);

  return (
    <Column as="main" fillWidth horizontal="center" paddingY="48" paddingX="24">
      <Column maxWidth="l" gap="40">
        <Column gap="12">
          <Text textVariant="label-default-s" onBackground="brand-medium">
            Settings
          </Text>
          <Heading as="h1" textVariant="display-strong-s">
            Manage your workspace
          </Heading>
        </Column>

        <Tabs defaultValue="profile" orientation="vertical" gap="32" s={{ direction: "column" }}>
          <TabList aria-label="Settings sections" minWidth="14rem" s={{ direction: "row" }}>
            <Tab value="profile" size="l" prefixIcon="person">
              Profile
            </Tab>
            <Tab value="notifications" size="l" prefixIcon="bell">
              Notifications
            </Tab>
            <Tab value="workspace" size="l" prefixIcon="settings">
              Workspace
            </Tab>
          </TabList>

          <TabPanel value="profile" keepMounted>
            <Column background="surface" border radius="l" padding="24" gap="24">
              <Heading as="h2" textVariant="heading-strong-m">
                Profile
              </Heading>
              <Row gap="16" vertical="center">
                <Avatar size="l" value="AP" />
                <Column gap="8">
                  <Button size="s" variant="secondary">
                    Upload photo
                  </Button>
                  <Text textVariant="label-default-s" onBackground="neutral-weak">
                    JPG or PNG, max 2 MB
                  </Text>
                </Column>
              </Row>
              <Form
                as="form"
                columns={{ xl: 2, s: 1 }}
                onSubmit={(event) => event.preventDefault()}
              >
                <Input id="name" label="Display name" />
                <Input id="email" label="Email" type="email" />
                <Select
                  id="timezone"
                  label="Timezone"
                  value={timezone}
                  onValueChange={(value) => setTimezone(value as string)}
                  options={[
                    { value: "utc", label: "UTC" },
                    { value: "cet", label: "Central European Time" },
                    { value: "est", label: "Eastern Time" },
                  ]}
                />
              </Form>
              <Row gap="12">
                <Button onClick={() => addToast({ tone: "success", message: "Profile saved" })}>
                  Save changes
                </Button>
                <Button variant="secondary">Cancel</Button>
              </Row>
            </Column>
          </TabPanel>

          <TabPanel value="notifications" gap="8">
            <Heading as="h2" textVariant="heading-strong-m" marginBottom="8">
              Notifications
            </Heading>
            <Setting label="Product updates" description="Release notes and changelog">
              <Switch
                checked={updates}
                onCheckedChange={() => setUpdates(!updates)}
                aria-label="Product updates"
              />
            </Setting>
            <Setting
              label="Weekly digest"
              info="A summary of the week's activity, sent once."
              control={
                <Switch
                  checked={digest}
                  onCheckedChange={() => setDigest(!digest)}
                  aria-label="Weekly digest"
                />
              }
              open={digest}
            >
              <Setting label="Send at" description="Hour of the day, in your timezone">
                <NumberInput
                  id="digest-hour"
                  aria-label="Send at"
                  min={0}
                  max={23}
                  value={digestHour}
                  onValueChange={setDigestHour}
                />
              </Setting>
            </Setting>
          </TabPanel>

          <TabPanel value="workspace">
            <Column
              background="surface"
              border="danger-alpha-medium"
              radius="l"
              padding="24"
              gap="16"
            >
              <Heading as="h2" textVariant="heading-strong-m" onBackground="danger-medium">
                Danger zone
              </Heading>
              <Text textVariant="body-default-s" onBackground="neutral-weak">
                Permanently delete your workspace and all associated data.
              </Text>
              <Row>
                <Button
                  tone="danger"
                  size="s"
                  data-agent-confirm="Deletes the workspace and all its data"
                >
                  Delete workspace
                </Button>
              </Row>
            </Column>
          </TabPanel>
        </Tabs>
      </Column>
    </Column>
  );
}
```
