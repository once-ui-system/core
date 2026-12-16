# NotificationRow
One notification: tinted icon, title, time, unread dot, open, archive and in-place actions
- icon: IconName
- tone?: NotificationTone = neutral
- title, time: ReactNode
- description, status, actions?: ReactNode
- timeTitle, href?: string
- unread, divided?: boolean = false
- onOpen, onArchive, onRestore?: () => void
- labels?: Partial<NotificationRowLabels>

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type NotificationRowLabels = { archive: string; restore: string; unread: string }
type NotificationTone = "neutral" | "brand" | "danger" | "warning" | "success"
```
