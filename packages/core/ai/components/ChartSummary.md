# ChartSummary (from `@once-ui-system/core/data`)
A chart's data as a hidden table for screen readers; charts render one
- data: readonly DataPoint[]
- series?: SeriesConfig | SeriesConfig[]
- xKey, locale, title, id?: string
- kind?: "cartesian" | "pie"
- valueFormat?: ValueFormat
- date?: DateConfig
- thresholds?: readonly ChartThreshold[]
- annotations?: readonly ChartAnnotation[]
- caption?: ReactNode

## Types

```ts
type ChartAnnotation = { x: string | number | Date; label: string; tone?: ChartMarkTone }
type ChartMarkTone = "neutral" | "info" | "danger" | "warning" | "success"
type ChartThreshold = { value?: number; from?: number; to?: number; label: string; tone?: ChartMarkTone; direction?: "above" | "below" | "none" }
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type DataPoint = { [key: string]?: string | number | Date | undefined; label?: string }
type DateConfig = { start?: Date; end?: Date; max?: Date; min?: Date; dual?: boolean; format?: string; presets?: PresetsConfig; selector?: boolean; onRangeChange?: (range: DateRange) => void }
type DateRange = { startDate?: Date; endDate?: Date }
type PresetsConfig = { display: boolean; granularity: "year" | "month" | "week" }
type SeriesConfig = { key: SeriesKey<DataPoint>; label?: string; color?: ColorValue; format?: ValueFormat }
type SeriesKey = Extract<keyof T, string>
type ValueFormat = number | "compact" | "percent" | NumberFormatOptions | (value: number) => string
```
