# GradientFx (from `@once-ui-system/fx`)
Animated grain gradient behind its children
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- colors?: string[]
- speed?: Speed
- grain?: number = 0.35
- blur?: number = 0.6
- angle?: number = -30
- seed?: number = 0
- reducedMotion?: boolean | "auto" = auto
- children?: React.ReactNode

## Types

```ts
type Speed = number | "medium" | "slow" | "fast"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
