# ColorInput
Colour field with hex and swatch; opens ColorPicker in a dropdown, optional alpha
Extends Input.
Mixins: LeafProps.
- value, defaultValue?: string
- onValueChange?: (value: string, details?: ChangeDetails) => void
- supportAlpha?: boolean = false
- labels?: ColorInputLabels
- picker?: "once" | "native" = once
- swatches?: string[]
- pickerLabels?: ColorPickerLabels

## Input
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

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type ColorInputLabels = { remove?: string; adjustOpacity?: string; opacity?: string }
type ColorPickerLabels = { area?: string; hue?: string; alpha?: string; eyeDropper?: string; format?: string; red?: string; green?: string; blue?: string; swatches?: string; brand?: string; accent?: string; neutral?: string }
// type FieldSize is one of these strings: s xl l m xs xxs
```

## Gotchas

- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- Show a field's error after it is blurred or the form is submitted, never on open: keep a touched flag per field and pass errorMessage={touched.email ? errors.email : undefined}. A form or Dialog that opens with red required-field errors reads as broken.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
