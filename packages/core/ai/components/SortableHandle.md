# SortableHandle
Grip button a Sortable row drags by when the list has handle; drags at once on touch
Extends IconButton.
Mixins: LeafProps.

## IconButton
Mixins: LeafProps.
- icon?: IconName = refresh
- iconActive?: boolean
- id, href?: string
- size?: TShirtSizes
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- rounded, loading, disabled?: boolean = false
- tooltip, children?: ReactNode
- tooltipPosition?: "top" | "bottom" | "left" | "right" = top
- variant?: ButtonVariant = primary
- tone?: Tone
- onClick?: React.MouseEventHandler<HTMLElement>

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
// type ButtonVariant is one of these strings: link ghost subtle glass primary secondary tertiary
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
