# DivergingBars (from `@once-ui-system/core/data`)
Signed value per item on one shared zero: gains right, losses left, each value written
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- title, description, emptyState, errorState?: React.ReactNode
- valueFormat?: ValueFormat
- locale, aria-label?: string
- tooltip?: boolean = true
- loading, error?: boolean
- data: readonly DataPoint[]
- dataKey?: SeriesKey<DataPoint> = "value" as SeriesKey<T>
- nameKey?: SeriesKey<DataPoint> = "label" as SeriesKey<T>
- gainColor, lossColor?: ColorValue
- details?: (row: DataPoint) => readonly string[]

## Types

```ts
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type DataPoint = { [key: string]?: string | number | Date | undefined; label?: string }
type SeriesKey = Extract<keyof T, string>
type ValueFormat = number | "compact" | "percent" | NumberFormatOptions | (value: number) => string
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
