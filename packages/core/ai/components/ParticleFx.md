# ParticleFx (from `@once-ui-system/fx`)
Ambient particles that gather into a shape and react to the pointer
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- density?: number = 100
- color?: ColorValue = brand-on-background-weak
- size?: SpacingToken = 2
- speed?: Speed
- interactive, glow, orbits, entrance?: boolean = false
- mode?: "repel" | "attract" = repel
- intensity?: number = 20
- opacity?: DisplayProps["opacity"] = 100
- reducedMotion?: boolean | "auto" = auto
- shape?: ParticleShape
- gather?: number = 0.6
- focus?: ParticleFocus
- sparks?: number = 0
- sparkColor?: ColorValue = accent-on-background-weak
- twinkle?: boolean = true
- className?: string
- style?: React.CSSProperties
- children?: React.ReactNode

## Types

```ts
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
type ParticleFocus = { x?: number; y?: number; radius?: number }
type ParticleShape = "star" | "ring" | "diamond" | readonly ShapePoint[]
type ShapePoint = { [key: number]?: number }
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
type Speed = number | "medium" | "slow" | "fast"
type UserSelect = "text" | "auto" | "none" | "all"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
