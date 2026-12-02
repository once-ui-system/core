# TabBarSidebarTrigger
Last TabBar item (More) that opens the Sidebar's phone drawer, a bottom sheet with mobileSide bottom
- label?: ReactNode
- icon?: IconName
- style?: React.CSSProperties
- className?: string
- aria-expanded, selected?: boolean
- aria-haspopup?: "dialog" | "menu"
- badge?: number | boolean

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```
