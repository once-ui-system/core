# MapPin (from `@once-ui-system/core/map`)
Marker look: label pill or dot
- children, prefix?: React.ReactNode
- icon?: IconName
- variant?: "pill" | "icon" | "dot"
- active?: boolean = false
- tone?: MapTone
- href?: string
- onClick?: (event: React.MouseEvent<HTMLElement>) => void

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
// type MapTone is one of these strings: neutral brand accent info danger warning success
```
