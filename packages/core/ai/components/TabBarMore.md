# TabBarMore
Last TabBar item (More): a bottom sheet of tiles for the other places, plus a foot slot. For apps with no Sidebar drawer
- places: readonly TabBarMorePlace[]
- label, className?: string
- icon?: IconName = moreHorizontal
- title, footer?: ReactNode
- columns?: 2 | 3 | 4 = 3
- open, aria-expanded, selected?: boolean
- onOpenChange?: (open: boolean) => void
- style?: React.CSSProperties
- aria-haspopup?: "dialog" | "menu"
- badge?: number | boolean

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type TabBarMorePlace = { href: string; icon: IconName; label: string; selected?: boolean; badge?: number | boolean; group?: string }
```
