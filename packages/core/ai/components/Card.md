# Card
Interactive surface — a clickable or linked panel with hover feedback; requires href or onClick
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
// type Schemes is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
