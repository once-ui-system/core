# Mask
Radial mask over its content, fixed or following the cursor
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- cursor?: boolean = false
- x, y?: number | CSSUnit
- radius?: number | CSSUnit = 50svh
- feather?: number = 100
- reducedMotion?: boolean | "auto" = auto
- className?: string
- style?: React.CSSProperties
- children?: React.ReactNode

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
