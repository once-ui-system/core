# Option
Selectable row in a menu, dropdown or select: label, description, prefix/suffix, link or click
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- label, prefix, suffix, description, children?: React.ReactNode
- href?: string
- value: string
- danger, selected, highlighted?: boolean
- tone?: Tone = neutral
- disabled?: boolean = false
- tabIndex?: number
- onClick?: (value: string) => void
- onLinkClick?: () => void

## Types

```ts
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
