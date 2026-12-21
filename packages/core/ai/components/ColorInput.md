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

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
// type ColorInputLabels: optional strings remove adjustOpacity opacity
// type ColorPickerLabels: optional strings area hue alpha eyeDropper format red green blue swatches brand accent neutral
// type FieldSize is one of these strings: s xl l m xs xxs
```

## Gotchas

- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- Show a field's error after blur or submit, never on open. useForm does it: <Field {...form.field("email")}><Input {...form.control("email")} /></Field>, <Form as="form" noValidate onSubmit={form.handleSubmit}>, <FormErrorSummary errors={form.summary} />.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
