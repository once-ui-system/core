# Calendar (from `@once-ui-system/core/calendar`)
Month/week/day of events, drag to book
- events: CalendarEvent[]
- view?: CalendarView
- defaultView?: CalendarView = month
- onViewChange?: (view: CalendarView) => void
- views?: CalendarView[] = ["month", "week", "day"]
- date, defaultDate, now?: Date
- onDateChange?: (date: Date) => void
- locale, className, aria-label?: string
- weekStartsOn?: number
- dayStartHour?: number = 0
- dayEndHour?: number = 24
- scrollToHour?: number = 8
- snapMinutes?: number = 15
- defaultDuration?: number = 60
- maxEventsPerDay?: number = 3
- height?: string = 36rem
- onEventSelect?: (event: CalendarEvent) => void
- onSlotSelect?: (slot: CalendarSlot) => void
- onEventChange?: (change: CalendarEventChange<CalendarEvent>) => void
- renderEvent?: (event: CalendarEvent, context: { view: CalendarView; timeLabel: string }) => ReactNode
- toolbar?: boolean = true
- toolbarEnd?: ReactNode
- labels?: Partial<CalendarLabels>
- style?: CSSProperties

## Types

```ts
type CalendarEvent = { id: string; title: string; start: Date; end: Date; allDay?: boolean; tone?: Tone; description?: string; editable?: boolean }
type CalendarEventChange = { event: CalendarEvent; start: Date; end: Date }
type CalendarLabels = { today: string; previous: string; next: string; month: string; week: string; day: string; allDay: string; more: (count: number) => string; view: string }
type CalendarSlot = { start: Date; end: Date; allDay: boolean }
type CalendarView = "month" | "week" | "day"
// type Tone is one of these strings: neutral brand accent info danger warning success
```
