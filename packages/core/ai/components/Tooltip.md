# Tooltip
Short hint on hover or focus of its children; with content and no children, an info icon (2.x InfoTip)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- label, content, children?: ReactNode
- size?: React.ComponentProps<typeof Icon>["size"]
- placement?: Placement
- delay?: number
- prefixIcon, suffixIcon?: IconName
- className?: string
- style?: React.CSSProperties

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
```

## Gotchas

- tooltip= names a control briefly, not on phones. A sentence is <Tooltip content={hint} />; more, a HoverCard.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
