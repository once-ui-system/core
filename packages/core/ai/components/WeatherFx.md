# WeatherFx (from `@once-ui-system/fx`)
Canvas rain, snow, leaves or lightning as an ambient layer
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- type?: WeatherType = rain
- speed?: Speed
- colors?: string[]
- intensity?: number = 50
- angle?: number = 0
- duration?: number
- trigger?: "mount" | "hover" | "click" = mount
- active, defaultActive?: boolean
- onActiveChange?: (active: boolean) => void
- reducedMotion?: boolean | "auto" = auto
- children?: React.ReactNode

## Types

```ts
type Speed = number | "medium" | "slow" | "fast"
type WeatherType = "rain" | "snow" | "leaves" | "lightning"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
