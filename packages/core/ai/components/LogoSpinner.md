# LogoSpinner
Once UI mark loader, for AI and brand loading states
Mixins: LeafProps.
- size?: TShirtSizes = m
- variant?: "twist" | "wave" = twist
- tone?: LogoSpinnerTone = brand
- speed?: number
- aria-label?: string

## Types

```ts
type LogoSpinnerTone = "neutral" | "brand" | "accent" | "inherit"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
