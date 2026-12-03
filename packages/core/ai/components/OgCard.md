# OgCard
Link preview card built from a URL's Open Graph data
Extends Card.
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- url?: string
- sizes?: string | number = 320px
- unoptimized?: boolean = false
- size?: CondensedTShirtSizes = m
- ogData?: Partial<OgData> | null
- direction?: "column" | "row" | "column-reverse" | "row-reverse" = column
- serviceConfig?: OgServiceConfig = {}
- title, description, favicon, image, cardUrl?: string | false

## Card
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Static panels (pricing tiers, testimonials, stats) — use Column + surface recipe
- children?: React.ReactNode
- href, className?: string
- onClick?: () => void
- fillHeight, selected?: boolean
- tint?: "brand" | "accent" | "info" | "success" | "warning" | "danger" | Schemes
- style?: React.CSSProperties

## Types

```ts
type CondensedTShirtSizes = "s" | "l" | "m"
type OgData = { title: string; description: string; image: string; url: string; faviconUrl?: string }
type OgServiceConfig = { proxyImageUrl?: (url: string) => string; proxyFaviconUrl?: (url: string) => string; fetchOgUrl?: string; proxyOgUrl?: string }
// type Schemes is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
