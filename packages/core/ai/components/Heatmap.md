# Heatmap (from `@once-ui-system/core/data`)
Grid of rows by columns, each cell's size in one hue (months by year, hours by day)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- title, description, emptyState, errorState?: React.ReactNode
- valueFormat?: ValueFormat
- locale, aria-label?: string
- tooltip?: boolean = true
- loading, error?: boolean
- data: readonly DataPoint[]
- columns: readonly (SeriesKey<DataPoint> | HeatmapColumn<DataPoint>)[]
- rowKey?: SeriesKey<DataPoint> = "label" as SeriesKey<T>
- color?: ColorValue
- legend?: { display?: boolean; less?: string; more?: string }
- details?: (row: DataPoint, column: SeriesKey<DataPoint>) => readonly string[]

## Types

```ts
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type DataPoint = { [key: string]?: string | number | Date | undefined; label?: string }
type HeatmapColumn = { key: SeriesKey<DataPoint>; label?: string }
type SeriesKey = Extract<keyof T, string>
type ValueFormat = number | "compact" | "percent" | NumberFormatOptions | (value: number) => string
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
