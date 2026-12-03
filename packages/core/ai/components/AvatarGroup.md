# AvatarGroup
Overlapping stack of avatars with a limit and an overflow count
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- avatars: AvatarProps[]
- size?: TShirtSizes = m
- reverse?: boolean = false
- limit?: number
- className?: string
- style?: React.CSSProperties

## Types

```ts
type AvatarProps = Avatar props
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
