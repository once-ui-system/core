# ColorPicker
Colour picker panel: area, hue/opacity tracks, HEX/RGB/OKLCH, eyedropper, swatches
Mixins: LeafProps.
- value?: string
- defaultValue?: string = #808080
- onValueChange, onValueCommit?: (value: string) => void
- supportAlpha, disabled?: boolean = false
- format?: ColorFormat
- onFormatChange?: (format: ColorFormat) => void
- swatches?: string[]
- themeSwatches, eyeDropper?: boolean = true
- labels?: ColorPickerLabels

## Types

```ts
type ColorFormat = "hex" | "rgb" | "oklch"
// type ColorPickerLabels: optional strings area hue alpha eyeDropper format red green blue swatches brand accent neutral
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
