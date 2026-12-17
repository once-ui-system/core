# Slider
Slider for a number, or with `range` a [start, end] pair; label, readout, error and size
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

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
