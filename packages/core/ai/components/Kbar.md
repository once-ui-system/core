# Kbar
Command palette opened with ⌘K: searchable sections of links and actions
- items: KbarItem[]
- children?: React.ReactNode
- size?: TShirtSizes
- placeholder?: string
- filter?: KbarFilter
- labels?: KbarLabels
- open, tabs?: boolean
- defaultOpen?: boolean = false
- onOpenChange?: (open: boolean) => void
- anchor?: "center" | "trigger" = center
- shortcut?: boolean = true
- queryItem?: (query: string) => KbarItem | null | undefined
- preview?: (item: KbarItem) => ReactNode

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type KbarFilter = (items: KbarItem[], query: string) => KbarItem[]
type KbarItem = { id: string; name: string; section: string; shortcut?: string[]; keywords?: string; href?: string; perform?: () => void; icon?: IconName; description?: ReactNode; placeholder?: string; preview?: ReactNode }
// type KbarLabels: optional strings dialog results noResults navigate goTo all tabs preview
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```
