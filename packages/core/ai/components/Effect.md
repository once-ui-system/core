# Effect (from `@once-ui-system/fx`)
One slot for the interchangeable ambient effects (blob, matrix, weather, particle, celebration)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- type?: EffectType = none
- colors?: string[]
- speed?: Speed
- reducedMotion?: boolean | "auto"
- blob?: Omit<React.ComponentProps<typeof BlobFx>, "children">
- matrix?: Omit<React.ComponentProps<typeof MatrixFx>, "children">
- weather?: Omit<React.ComponentProps<typeof WeatherFx>, "children">
- particle?: Omit<React.ComponentProps<typeof ParticleFx>, "children">
- celebration?: Omit<React.ComponentProps<typeof CelebrationFx>, "children">
- children?: React.ReactNode

## Types

```ts
// type EffectType is one of these strings: none blob matrix weather particle celebration
type Speed = number | "medium" | "slow" | "fast"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
