# FileTree
Accessible hierarchical file and folder explorer with selection and expandable folders
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- items: FileTreeItem[]
- selectedId?: string | null
- defaultSelectedId, aria-label?: string
- expandedIds?: string[]
- defaultExpandedIds?: string[] = []
- onSelectedIdChange?: (selectedId: string, item: FileTreeItem) => void
- onSelect, onItemClick?: (item: FileTreeItem) => void
- onExpandedIdsChange?: (expandedIds: string[], item: FileTreeFolder) => void
- renderItem?: ( item: FileTreeItem, state: { selected: boolean; expanded: boolean; depth: number }, ) => React.ReactNode
- emptyState, loadingState?: React.ReactNode
- loading?: boolean = false
- size?: "s" | "m" = m

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type FileTreeFile = { id: string; name: string; type: "file"; icon?: IconName }
type FileTreeFolder = { id: string; name: string; type: "folder"; icon?: IconName; children: FileTreeItem[] }
type FileTreeItem = FileTreeFolder | FileTreeFile
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
