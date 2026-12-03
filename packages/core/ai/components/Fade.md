# Fade
Gradient fade strip at the edge of a scroll container, optionally blurred or patterned
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Wrapping content — it is an absolute edge overlay, not a container
- className?: string
- to?: "bottom" | "top" | "left" | "right" = bottom
- base?: BaseColor = page
- blur?: number | CSSUnit
- pattern?: { display?: boolean; size?: SpacingToken; } = { display: false, size: "4", }
- style?: React.CSSProperties
- children?: ReactNode
- position?: CSSProperties["position"] = relative

## Types

```ts
type BaseColor = "page" | "surface" | "overlay" | "transparent" | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
