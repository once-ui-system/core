# LineBarChart (from `@once-ui-system/core/data`)
Combined line and bar series on shared axes
Mixins: ChartMarksProps, ChartProps, CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- barWidth?: BarWidth = l
- curve?: CurveType = natural
- reverseY, reverseX, error, loading?: boolean = false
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
// type CurveType is one of these strings: step linear basis basisClosed basisOpen bumpX bumpY bump linearClosed natural monotoneX monotoneY monotone stepBefore stepAfter
type DataStyle = "categorical" | "divergent" | "sequential"
type LegendConfig = { display?: boolean; direction?: "row" | "column"; position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center" }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
