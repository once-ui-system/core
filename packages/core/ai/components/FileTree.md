# FileTree
Accessible hierarchical file and folder explorer with selection and expandable folders
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- items: FileTreeItem[]
- selectedId?: string | null
- defaultSelectedId, aria-label?: string
- expandedIds, checkedIds, defaultCheckedIds?: string[]
- defaultExpandedIds?: string[] = []
- onSelectedIdChange?: (selectedId: string, item: FileTreeItem) => void
- onSelect, onItemClick?: (item: FileTreeItem) => void
- onExpandedIdsChange?: (expandedIds: string[], item: FileTreeFolder) => void
- renderItem?: ( item: FileTreeItem, state: { selected: boolean; expanded: boolean; depth: number }, ) => React.ReactNode
- emptyState, loadingState?: React.ReactNode
- loading, checkable?: boolean = false
- size?: "s" | "m" = m
- onCheckedIdsChange?: (checkedIds: string[], item: FileTreeItem) => void
- loadChildren?: (folder: FileTreeFolder) => Promise<FileTreeItem[]>
- labels?: FileTreeLabels

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type FileTreeFile = { id: string; name: string; type: "file"; icon?: IconName }
type FileTreeFolder = { id: string; name: string; type: "folder"; icon?: IconName; children: FileTreeItem[]; lazy?: boolean }
type FileTreeItem = FileTreeFolder | FileTreeFile
// type FileTreeLabels: optional strings tree empty loading loadError retry
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
