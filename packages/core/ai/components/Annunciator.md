# Annunciator
Alarm panel: a tile per point, lit by state, press to acknowledge
- alarms: readonly Alarm[] = []
- onAcknowledge?: (ids: string[]) => void
- columns?: number
- flash?: boolean = true
- labels?: AnnunciatorLabels

## Types

```ts
type Alarm = { id: string; label: string; priority: AlarmPriority; active: boolean; acknowledged: boolean; tag?: string; since?: Date | string | number; detail?: string; shelved?: boolean }
type AlarmLabels = { priority: Record<AlarmPriority, string>; state: Record<AlarmState, string>; acknowledge: string; acknowledgeAll: string; announce: (alarm: Alarm, priority: string) => string; empty: string; counts: (active: number, unacknowledged: number) => string }
type AlarmPriority = "medium" | "critical" | "high" | "low"
type AlarmState = "normal" | "shelved" | "unacknowledged" | "acknowledged" | "returned"
type AnnunciatorLabels = { acknowledge?: string; acknowledgeAll?: string; announce?: (alarm: Alarm, priority: string) => string; empty?: string; counts?: (active: number, unacknowledged: number) => string; priority?: Partial<AlarmLabels["priority"]>; state?: Partial<AlarmLabels["state"]> }
```
