# NotificationBell
A header's bell with an unread dot that opens a NotificationPanel beside it, or as a swipe-down bottom sheet on a phone
- unreadCount?: number = 0
- children: ReactNode
- label?: string = Notifications
- unreadLabel?: (count: number) => string = (count) => `${count} unread`
- placement?: Placement = bottom-end
- width?: `${number}rem` = 22rem
- ring?: number | string
- variant?: "secondary" | "tertiary" | "ghost" = secondary
- open?: boolean
- onOpenChange?: (open: boolean) => void

## Types

```ts
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
```
