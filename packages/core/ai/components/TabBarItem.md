# TabBarItem
One place in a TabBar: icon over a short label, the current page on a pill, an optional count or dot
- href, className?: string
- onClick?: (event: React.MouseEvent<HTMLElement>) => void
- icon: IconName
- label: ReactNode
- selected?: boolean = false
- badge?: number | boolean
- style?: React.CSSProperties
- aria-haspopup?: "dialog" | "menu"
- aria-expanded?: boolean

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```
