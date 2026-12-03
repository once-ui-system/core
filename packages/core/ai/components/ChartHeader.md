# ChartHeader (from `@once-ui-system/core/data`)
Title, description and date-range picker with presets above a chart
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- title, description?: React.ReactNode
- dateRange?: DateRange
- date?: DateConfig
- onDateRangeChange?: (range: DateRange) => void
- presets?: PresetsConfig = { display: true, granularity: "week" }

## Types

```ts
type DateConfig = { start?: Date; end?: Date; max?: Date; min?: Date; dual?: boolean; format?: string; presets?: PresetsConfig; selector?: boolean; onRangeChange?: (range: DateRange) => void }
type DateRange = { startDate?: Date; endDate?: Date }
type PresetsConfig = { display: boolean; granularity: "year" | "month" | "week" }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
