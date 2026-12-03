# Media
Image, YouTube or MP4 by src, with aspect ratio, loading state, caption and enlarge
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Raw img elements
- aspectRatio?: string = original
- height?: number | CSSUnit
- alt?: string = ""
- loading, enlarge, unoptimized, stretch, sound, controls?: boolean = false
- objectFit?: CSSProperties["objectFit"] = cover
- src: string
- sizes?: string | number = 100vw
- priority?: boolean
- caption?: ReactNode
- fillWidth, loop, autoplay?: boolean = true
- style?: CSSProperties
- className?: string

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
