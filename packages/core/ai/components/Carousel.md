# Carousel
Image slideshow with arrows, dots or thumbnails and autoplay; mode="snap" is a touch track (2.x Swiper)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- items: CarouselItem[]
- mode?: "fade" | "snap" = fade
- controls?: boolean | "contained"
- priority, stretch, unoptimized, defaultRevealed?: boolean
- indicator?: "line" | "thumbnail" | false
- translateY?: SpacingToken | number | CSSUnit
- aspectRatio?: string
- sizes?: string | number
- thumbnail?: ThumbnailItem
- play?: { auto?: boolean; interval?: number; controls?: boolean; progress?: boolean; pauseLabel?: string; playLabel?: string; }

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type CarouselItem = { slide: string | React.ReactNode; alt?: string }
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
type ThumbnailItem = { scaling?: number; height?: SpacingToken | number | CSSUnit; sizes?: string | number }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
