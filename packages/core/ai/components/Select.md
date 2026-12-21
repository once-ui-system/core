# Select
Dropdown select for one or many options, with optional search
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

## Input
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

## Dropdown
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

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
// type FieldSize is one of these strings: s xl l m xs xxs
type NavigationLayout = "grid" | "row" | "column"
type OptionProps = Option props
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
// type SelectLabels: optional strings search clear
type SelectOptionType = Omit<OptionProps, "selected">
```

## Gotchas

- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- A form value is a Select with label, value and onValueChange: it closes on pick (a multiple Select stays open while picking) and draws its own chevron (a suffix you pass replaces it); never rebuild it from Dropdown and Options. A toolbar sort, filter or action picker is not a form value: use a Dropdown with Options behind a secondary Button with suffixIcon="chevronDown" that names the current choice.
- A context menu is <Dropdown openOn="contextmenu" trigger={region}>{options}</Dropdown>: a real menu (menu roles, arrow keys, Escape returns focus) that opens at the pointer and stays on screen. Set contents so the trigger region renders no box of its own (display: contents) and an absolutely positioned or grid/flex child keeps its layout. Never hand-make a right-click menu.
- Show a field's error after blur or submit, never on open. useForm does it: <Field {...form.field("email")}><Input {...form.control("email")} /></Field>, <Form as="form" noValidate onSubmit={form.handleSubmit}>, <FormErrorSummary errors={form.summary} />.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
