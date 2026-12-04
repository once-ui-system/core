# ColorButton
Compact colour trigger: a button with a swatch and the hex that opens Once UI's ColorPicker, committing when it closes
- value, defaultValue, id, aria-describedby, className?: string
- label: string
- onValueChange, onValueCommit?: (value: string) => void
- size?: TShirtSizes = s
- variant?: "primary" | "secondary" | "tertiary" = secondary
- disabled?: boolean
- picker?: "once" | "native" = once
- swatches?: string[]
- pickerLabels?: ColorPickerLabels
- showValue?: boolean = true
- style?: React.CSSProperties

## Types

```ts
// type ColorPickerLabels: optional strings area hue alpha eyeDropper format red green blue swatches brand accent neutral
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```
