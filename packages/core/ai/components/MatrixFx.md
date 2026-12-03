# MatrixFx (from `@once-ui-system/fx`)
Canvas dot-matrix field with reveal, flicker and an optional bulge wave
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- speed?: Speed
- colors?: string[] = ["brand-solid-medium"]
- size, spacing?: number = 3
- revealFrom?: "center" | "top" | "bottom" | "left" | "right" = center
- trigger?: "hover" | "instant" | "mount" | "click" | "manual" = instant
- active, flicker?: boolean = false
- bulge?: BulgeConfig
- fps?: number = 60
- reducedMotion?: boolean | "auto" = auto
- children?: React.ReactNode

## Types

```ts
type BulgeConfig = { type?: "ripple" | "wave"; duration?: number; intensity?: number; repeat?: boolean; delay?: number }
type Speed = number | "medium" | "slow" | "fast"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
