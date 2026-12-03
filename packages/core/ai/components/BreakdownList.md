# BreakdownList (from `@once-ui-system/core/data`)
Ranked parts of a whole: name, amount and a share bar behind each row (top pages, referrers, spend by category)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- data: readonly DataPoint[]
- dataKey?: SeriesKey<DataPoint> = "value" as SeriesKey<T>
- nameKey?: SeriesKey<DataPoint> = "label" as SeriesKey<T>
- title?: ReactNode
- headings?: readonly [ReactNode, ReactNode]
- valueFormat?: ValueFormat
- locale, otherLabel?: string
- scale?: "max" | "total" = max
- showShare, loading?: boolean = false
- color?: ColorValue
- sort?: boolean = true
- limit?: number
- prefix?: (row: DataPoint) => ReactNode
- href?: (row: DataPoint) => string | undefined
- emptyState?: ReactNode = No data yet

## Types

```ts
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type DataPoint = { [key: string]?: string | number | Date | undefined; label?: string }
type SeriesKey = Extract<keyof T, string>
type ValueFormat = number | "compact" | "percent" | NumberFormatOptions | (value: number) => string
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
