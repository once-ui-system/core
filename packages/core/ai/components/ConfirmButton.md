# ConfirmButton
Button for hard-to-undo actions: press twice or hold to confirm
Extends Button.
Mixins: LeafProps.
- onConfirm: () => void
- mode?: "twice" | "hold" = twice
- labels?: Partial<ConfirmButtonLabels>
- timeout?: number = 4000
- holdDuration?: number = 1500
- armed?: boolean
- defaultArmed?: boolean = false
- onArmedChange?: (armed: boolean) => void
- armedTone?: ButtonProps["tone"] = danger

## Button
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

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
// type ButtonHover is one of these strings: glow pulse pixel sweep rise shine
type ButtonProps = Button props
// type ButtonVariant is one of these strings: link ghost subtle glass primary secondary tertiary
type ConfirmButtonLabels = { confirm: string; armed: string; holding: string }
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

## Gotchas

- A Button or IconButton passed as a Dropdown trigger renders a real <button type="button"> with aria-haspopup and aria-expanded, reachable by keyboard. Pass it as trigger as is; never add type="button" or a no-op onClick, or wrap it in a focusable Row, to make it one.
- Write 3.0 prop names, not 1.x or 2.x ones from memory: open (not isOpen), checked (not isChecked), SegmentedControl value/onValueChange/defaultValue (not selected/onToggle/defaultSelected), Tag tone (not scheme or variant), Button tone="danger" (not variant="danger"), Text/Heading textVariant (not variant), field size/prefix/suffix/corners (not height/hasPrefix/hasSuffix/radius), Table onSelectedChange (not onSelectionChange), CodeBlock collapsible (not isCollapsible). The validator names the 3.0 prop.
- A Button in a form that should submit it needs type="submit": with neither onClick, href nor type it renders <button type="button">, which unlike a native <button> never submits.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
