# DatePicker
Inline calendar for a date and optional time, min/max, isDateDisabled; `range` picks a range, with presets
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- range, autoFocus, previousMonth, nextMonth, timePicker, nested, open?: boolean
- style?: React.CSSProperties
- defaultValue, value?: Date | DateRange
- className, locale?: string
- size?: CondensedTShirtSizes
- onValueChange?: ((date: Date, details?: ChangeDetails) => void) | ((range: DateRange, details?: ChangeDetails) => void)
- minDate, maxDate?: Date
- isDateDisabled?: (date: Date) => boolean
- onApply?: (date: Date) => void
- defaultTime?: { hours: number; minutes: number; }
- onHover?: (date: Date | null) => void
- labels?: DatePickerLabels
- minRange, maxRange?: number
- presets?: boolean | DateRangePreset[]
- months?: 1 | 2

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type CondensedTShirtSizes = "s" | "l" | "m"
type DatePickerLabels = { previousMonth?: string; nextMonth?: string; month?: (month: string) => string; year?: (year: number) => string; backToCalendar?: string; apply?: string; hours?: string; minutes?: string; am?: string; pm?: string; presets?: string; presetRanges?: DateRangePresetLabels }
type DateRange = { startDate?: Date; endDate?: Date }
type DateRangePreset = { label: string; range: () => DateRange }
// type DateRangePresetLabels: optional strings today last7Days last30Days thisMonth lastMonth
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
