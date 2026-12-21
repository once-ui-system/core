# DateInput
Field that opens a calendar for a date, optionally with time; `range` gives start and end fields
Extends Input.
Mixins: LeafProps.
- id: string
- range, open, defaultOpen, fillWidth, timePicker?: boolean
- label, placeholder, locale, startLabel, endLabel?: string
- value, defaultValue?: Date | DateRange
- onValueChange?: ((date: Date, details?: ChangeDetails) => void) | ((range: DateRange, details?: ChangeDetails) => void)
- onOpenChange?: (open: boolean) => void
- minHeight, minRange, maxRange?: number
- minDate, maxDate?: Date
- isDateDisabled?: (date: Date) => boolean
- labels?: DatePickerLabels
- presets?: boolean | DateRangePreset[]

## Input
Mixins: LeafProps.
- id: string
- label, placeholder?: string
- size?: FieldSize
- error, focusRing, glow, loading?: boolean = false
- errorMessage, description, prefix, suffix?: ReactNode
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- variant?: "default" | "ghost" = default
- characterCount?: boolean
- cursor?: undefined | "interactive"
- onValueChange?: (value: string, details?: ChangeDetails) => void
- validate?: (value: ReactNode) => ReactNode | null
- reveal, fillWidth?: boolean = true
- span?: number

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type DatePickerLabels = { previousMonth?: string; nextMonth?: string; month?: (month: string) => string; year?: (year: number) => string; backToCalendar?: string; apply?: string; hours?: string; minutes?: string; am?: string; pm?: string; presets?: string; presetRanges?: DateRangePresetLabels }
type DateRange = { startDate?: Date; endDate?: Date }
type DateRangePreset = { label: string; range: () => DateRange }
// type DateRangePresetLabels: optional strings today last7Days last30Days thisMonth lastMonth
// type FieldSize is one of these strings: s xl l m xs xxs
```

## Gotchas

- Field heights run a step above Button's: Input size xs is 40px, s 48px, m 56px (the default). A field beside a size="s" Button (32px), as in a toolbar or filter row, takes size="xxs", which is 32px too; Form size="xxs" sets it for every field inside. An xxs field has no floating label: label shows as the placeholder, so keep label for the accessible name.
- Show a field's error after blur or submit, never on open. useForm does it: <Field {...form.field("email")}><Input {...form.control("email")} /></Field>, <Form as="form" noValidate onSubmit={form.handleSubmit}>, <FormErrorSummary errors={form.summary} />.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
