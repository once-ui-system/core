# WorkspaceSwitcher
Workspace or org switcher: current pinned, groups, search; bottom sheet on phones
- items: WorkspaceSwitcherItem[]
- value, defaultValue?: string
- onValueChange?: (value: string) => void
- groups?: WorkspaceSwitcherGroup[]
- pinCurrent, counts?: boolean = true
- searchAbove?: number | false = 6
- loading, defaultOpen?: boolean = false
- onCreate?: () => void
- footer, trigger?: ReactNode
- size?: "s" | "m" = m
- mobileBelow?: "xs" | "s" | "m" | "l" | false = s
- minWidth?: number | `${number}rem` | `${number}px` = 20rem
- open?: boolean
- onOpenChange?: (open: boolean) => void
- labels?: WorkspaceSwitcherLabels

## Types

```ts
type WorkspaceSwitcherGroup = { id: string; label: string }
type WorkspaceSwitcherItem = { value: string; label: string; description?: ReactNode; src?: string; prefix?: ReactNode; group?: string; keywords?: string[]; disabled?: boolean }
// type WorkspaceSwitcherLabels: optional strings title current search noMatch empty loading pick create
```
