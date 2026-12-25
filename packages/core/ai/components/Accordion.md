# Accordion
One collapsible section: a clickable title row that shows and hides its content
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- title, children: React.ReactNode
- icon?: IconName = chevronDown
- iconRotation?: number
- size?: TShirtSizes = m
- radius?: RadiusSize = m
- titleVariant?: TextVariant = heading-strong-s
- open?: boolean
- defaultOpen?: boolean = false
- onOpenChange?: (open: boolean) => void
- className?: string
- style?: React.CSSProperties
- headerProps?: React.ComponentProps<typeof Row>
- contentProps?: React.ComponentProps<typeof Column>
- toggleOnHeaderClick?: boolean = true
- action?: React.ReactNode

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
// type RadiusSize is one of these strings: s xl l m xs none full
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
```

## Gotchas

- Leave iconRotation unset with icon="chevronDown" (default) or icon="plus": they play their own open motion (flip, plus to cross). iconRotation turns the icon instead.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
