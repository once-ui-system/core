# PieChart (from `@once-ui-system/core/data`)
Pie or donut chart of parts of a whole, with legend and tooltip
Mixins: ChartProps, CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- data-viz-style?: DataStyle | (string & {})
- ring?: { inner: number; outer: number } = { inner: 0, outer: 80 }
- dataKey?: SeriesKey<DataPoint> = value
- nameKey?: SeriesKey<DataPoint> = name
- origo?: { x: number; y: number } = { x: 50, y: 50 }
- gap?: number = 2
- cornerRadius?: number = 4
- sort, error, loading?: boolean = false
- legend?: LegendConfig = {}
- border?: Colors | ColorAlpha | "surface" | "transparent" | boolean = neutral-alpha-weak
- tooltip?: boolean = true

## Types

```ts
type ColorAlpha = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success" | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`}/${number}`
type Colors = `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type DataPoint = { [key: string]?: string | number | Date | undefined; label?: string }
type DataStyle = "categorical" | "divergent" | "sequential"
type LegendConfig = { display?: boolean; direction?: "row" | "column"; position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center" }
type SeriesKey = Extract<keyof T, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
