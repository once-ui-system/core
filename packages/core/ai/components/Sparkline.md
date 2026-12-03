# Sparkline (from `@once-ui-system/core/data`)
Tiny SVG trend line, area or bars for a stat tile or table cell
- data: readonly number[] | readonly T[]
- valueKey?: SeriesKey<T>
- variant?: "line" | "area" | "bar" = line
- color?: ColorValue = blue
- width?: number | string = 100%
- height?: number | string = 32
- curve?: SparklineCurve = monotone
- showLast?: boolean = false
- min, max?: number
- valueFormat?: ValueFormat
- locale, aria-label?: string

## Types

```ts
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type SeriesKey = Extract<keyof T, string>
type SparklineCurve = "step" | "linear" | "natural" | "monotone"
type ValueFormat = number | "compact" | "percent" | NumberFormatOptions | (value: number) => string
```
