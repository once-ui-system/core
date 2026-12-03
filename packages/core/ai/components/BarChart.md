# BarChart (from `@once-ui-system/core/data`)
Bar chart for categorical series, with axes, legend, tooltip, loading and empty states
Mixins: ChartMarksProps, ChartProps, CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- barWidth?: BarWidth = l
- hover, reverseY, reverseX, error, loading?: boolean = false
- orientation?: "vertical" | "horizontal" = vertical
- stack?: boolean | "percent" = false
- data-viz-style?: DataStyle | (string & {})
- legend?: LegendConfig = {}
- tooltip?: boolean = true
- grid?: "x" | "y" | "both" | "none" = y
- axis?: "x" | "y" | "both" | "none" = both
- border?: Colors | ColorAlpha | "surface" | "transparent" | boolean = neutral-alpha-weak

## Types

```ts
type BarWidth = number | "s" | "xl" | "l" | "m" | "xs" | "fill"
type ColorAlpha = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success" | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`}/${number}`
type Colors = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type DataStyle = "categorical" | "divergent" | "sequential"
type LegendConfig = { display?: boolean; direction?: "row" | "column"; position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center" }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
