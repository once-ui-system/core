# FlipFx (from `@once-ui-system/fx`)
Card that flips between a front and back face on click, timer or control
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- flipDirection?: "horizontal" | "vertical"
- timing, autoFlipInterval?: number
- flipped, disableClickFlip?: boolean
- onFlip?: (flipped: boolean) => void
- front, back: React.ReactNode
- className?: string
- style?: React.CSSProperties

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
