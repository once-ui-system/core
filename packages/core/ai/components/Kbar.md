# Kbar
Command palette opened with ⌘K: searchable sections of links and actions
- items: KbarItem[]
- children?: React.ReactNode
- size?: TShirtSizes
- placeholder?: string
- filter?: KbarFilter
- labels?: KbarLabels
- open?: boolean
- defaultOpen?: boolean = false
- onOpenChange?: (open: boolean) => void

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type KbarFilter = (items: KbarItem[], query: string) => KbarItem[]
type KbarItem = { id: string; name: string; section: string; shortcut?: string[]; keywords?: string; href?: string; perform?: () => void; icon?: IconName; description?: ReactNode; placeholder?: string }
type KbarLabels = { dialog?: string; results?: string; noResults?: string; navigate?: string; goTo?: string }
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```
