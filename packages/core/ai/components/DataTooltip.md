# DataTooltip (from `@once-ui-system/core/data`)
Tooltip body for charts: label, series swatches and formatted values
- active?: boolean
- payload?: readonly Record<string, any>[]
- label?: string | number
- dataKey?: string = name
- DataTooltip?: React.ReactNode
- date?: DateConfig = { format: "MMM d" }
- showSwatches?: boolean = true
- variant?: ChartVariant = gradient
- formatValue?: (value: number, dataKey?: string) => string

## Types

```ts
type ChartVariant = "flat" | "outline" | "gradient"
type DateConfig = { start?: Date; end?: Date; max?: Date; min?: Date; dual?: boolean; format?: string; presets?: PresetsConfig; selector?: boolean; onRangeChange?: (range: DateRange) => void }
type DateRange = { startDate?: Date; endDate?: Date }
type PresetsConfig = { display: boolean; granularity: "year" | "month" | "week" }
```
