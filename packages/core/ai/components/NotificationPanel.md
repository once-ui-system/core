# NotificationPanel
Notifications grouped by day with a header (count, Mark all as read), View all, and loading, empty and error states
- entries: NotificationEntry[] | null
- error?: string | null
- onRetry, onMarkAllRead, onViewAll?: () => void
- header?: ReactNode | false
- unreadCount?: number = 0
- footer?: ReactNode
- viewAllHref?: string
- skeletonRows?: number = 3
- maxHeight?: number | `${number}rem`
- grouped?: boolean = true
- empty?: { icon?: IconName; visual?: ReactNode; title?: ReactNode; }
- labels?: Partial<NotificationPanelLabels>

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type NotificationEntry = { id: string; date: string; time: ReactNode; title: ReactNode; href?: string; description?: ReactNode; tone?: NotificationTone; icon: IconName; status?: ReactNode; timeTitle?: string; unread?: boolean; actions?: ReactNode; onOpen?: () => void; onArchive?: () => void; onRestore?: () => void }
type NotificationPanelLabels = { title: string; markAllRead: string; viewAll: string; retry: string; today: string; yesterday: string; thisWeek: string; earlier: string; empty: string; archive: string; restore: string; unread: string }
type NotificationTone = "neutral" | "brand" | "danger" | "warning" | "success"
```
