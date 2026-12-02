# DatePicker
Inline calendar for a date and optional time, with min/max; `range` picks a range
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- range, autoFocus, previousMonth, nextMonth, timePicker, nested, open?: boolean
- style?: React.CSSProperties
- defaultValue, value?: Date | DateRange
- className, locale?: string
- size?: CondensedTShirtSizes
- onValueChange?: ((date: Date, details?: ChangeDetails) => void) | ((range: DateRange, details?: ChangeDetails) => void)
- minDate, maxDate?: Date
- onApply?: (date: Date) => void
- defaultTime?: { hours: number; minutes: number; }
- onHover?: (date: Date | null) => void
- labels?: DatePickerLabels
- months?: 1 | 2

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type CondensedTShirtSizes = "s" | "l" | "m"
type DatePickerLabels = { previousMonth?: string; nextMonth?: string; month?: (month: string) => string; year?: (year: number) => string; backToCalendar?: string; apply?: string; hours?: string; minutes?: string; am?: string; pm?: string }
type DateRange = { startDate?: Date; endDate?: Date }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
