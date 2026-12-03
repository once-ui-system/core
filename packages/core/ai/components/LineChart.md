# LineChart (from `@once-ui-system/core/data`)
Line or area chart for trends over time, with axes, legend, tooltip and states
Mixins: ChartMarksProps, ChartProps, CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- curve?: CurveType = natural
- stack?: boolean | "percent" = false
- reverseY, reverseX, error, loading?: boolean = false
- animation, tooltip?: boolean = true
- animationBegin, animationDuration?: number
- animationEasing?: unknown
- xAxisType?: "number" | "category"
- xDomain?: [number, number]
- data-viz-style?: DataStyle | (string & {})
- legend?: LegendConfig = {}
- grid, axis?: "x" | "y" | "both" | "none" = both
- border?: Colors | ColorAlpha | "surface" | "transparent" | boolean = neutral-alpha-weak

## Types

```ts
type ColorAlpha = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success" | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`}/${number}`
type Colors = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
// type CurveType is one of these strings: step linear basis basisClosed basisOpen bumpX bumpY bump linearClosed natural monotoneX monotoneY monotone stepBefore stepAfter
type DataStyle = "categorical" | "divergent" | "sequential"
type LegendConfig = { display?: boolean; direction?: "row" | "column"; position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center" }
```

## Gotchas

- The x axis is xKey, else the first non-series key of data[0]: pass xKey when rows carry an id. A missing value is a gap. Series color: a data hue ("blue"), "brand" (not "brand-strong", white in dark) or CSS; a pie slice takes color from its row.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
