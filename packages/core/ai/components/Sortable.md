# Sortable
List people reorder by mouse, touch or keyboard; lists sharing a group trade rows
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Native HTML5 draggable, which does nothing on touch and has no keyboard path
- items: readonly string[]
- onReorder?: (items: string[], move: SortableReorder) => void
- group, name, label?: string
- onMove?: (id: string, to: SortablePosition, from: SortablePosition) => void
- direction?: SortableDirection = column
- handle, disabled?: boolean = false
- labels?: Partial<SortableLabels>

## Types

```ts
type SortableAnnouncement = { item: string; position: number; total: number; list?: string }
type SortableDirection = "row" | "column"
type SortableLabels = { instructions: string; handle: (item?: string) => string; lifted: (a: SortableAnnouncement) => string; moved: (a: SortableAnnouncement) => string; dropped: (a: SortableAnnouncement) => string; cancelled: (a: SortableAnnouncement) => string }
type SortablePosition = { list: string; index: number }
type SortableReorder = { id: string; from: number; to: number }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
