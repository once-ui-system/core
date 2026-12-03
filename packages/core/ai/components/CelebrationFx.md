# CelebrationFx (from `@once-ui-system/fx`)
Canvas confetti or fireworks burst for a completed milestone
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- type?: CelebrationType = confetti
- speed?: Speed
- colors?: string[]
- intensity?: number = 50
- duration?: number = 3000
- trigger?: "mount" | "hover" | "click" = mount
- active, defaultActive?: boolean
- onActiveChange?: (active: boolean) => void
- reducedMotion?: boolean | "auto" = auto
- children?: React.ReactNode

## Types

```ts
type CelebrationType = "confetti" | "fireworks"
type Speed = number | "medium" | "slow" | "fast"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
