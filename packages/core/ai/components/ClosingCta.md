# ClosingCta (from `@once-ui-system/blocks`)
Landing part: closing poster on a gradient field
- section: LandingSectionPlan
- resolveHref?: (href: string) => string
- light?: boolean
- hover?: ButtonHover

## Types

```ts
// type ButtonHover is one of these strings: glow pulse pixel sweep rise shine
type LandingSectionPlan = { id?: string; type: LandingSectionType; name?: string; layout?: string; label?: string; note?: string; artwork?: string; props?: Record<string, unknown> }
// type LandingSectionType is one of these strings: about hero custom features stats gallery testimonials team pricing faq logos cta contact comparison
```
