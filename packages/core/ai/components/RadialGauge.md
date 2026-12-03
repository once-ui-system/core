# RadialGauge (from `@once-ui-system/core/data`)
Circular or arc tick gauge for a single metric with a centre readout
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- width, height?: number = 300
- line?: { count?: number; width?: number; length?: number; }
- unit, children?: React.ReactNode
- value?: number = 7
- angle?: { start: number; sweep: number; } = { start: 0, sweep: 360, }
- direction?: "cw" | "ccw" = cw
- edgePad?: number = 0
- tone?: "success" | "neutral" | "warning" | "danger"
- hueRange?: [number, number]
- color?: ColorValue = contrast

## Types

```ts
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
