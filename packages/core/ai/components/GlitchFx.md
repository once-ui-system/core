# GlitchFx (from `@once-ui-system/fx`)
Glitch distortion on any block, on hover or continuous
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- children: React.ReactNode
- speed?: Speed = medium
- interval?: number = 2500
- trigger?: "instant" | "hover" | "custom" = instant
- continuous?: boolean = true

## Types

```ts
type Speed = number | "medium" | "slow" | "fast"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
