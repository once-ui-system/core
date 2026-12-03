# SidebarTrigger
Button that folds the Sidebar, or opens its drawer on phones
- icon?: IconName
- tooltip?: ReactNode
- size?: React.ComponentProps<typeof IconButton>["size"]
- variant?: React.ComponentProps<typeof IconButton>["variant"] = tertiary
- className?: string
- style?: React.CSSProperties
- onClick?: React.MouseEventHandler<HTMLElement>
- labels?: { collapse?: string; expand?: string; menu?: string }

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```
