# AlarmList
Alarms in working order with priority, state in words and Acknowledge
- alarms: readonly Alarm[] = []
- onAcknowledge?: (ids: string[]) => void
- showNormal, showShelved?: boolean = false
- header?: React.ReactNode | false
- announce?: boolean = true
- locale, timeZone?: string
- labels?: AnnunciatorLabels

## Types

```ts
type Alarm = { id: string; label: string; priority: AlarmPriority; active: boolean; acknowledged: boolean; tag?: string; since?: Date | string | number; detail?: string; shelved?: boolean }
type AlarmLabels = { priority: Record<AlarmPriority, string>; state: Record<AlarmState, string>; acknowledge: string; acknowledgeAll: string; announce: (alarm: Alarm, priority: string) => string; empty: string; counts: (active: number, unacknowledged: number) => string }
type AlarmPriority = "medium" | "critical" | "high" | "low"
type AlarmState = "normal" | "shelved" | "unacknowledged" | "acknowledged" | "returned"
type AnnunciatorLabels = { acknowledge?: string; acknowledgeAll?: string; announce?: (alarm: Alarm, priority: string) => string; empty?: string; counts?: (active: number, unacknowledged: number) => string; priority?: Partial<AlarmLabels["priority"]>; state?: Partial<AlarmLabels["state"]> }
```
