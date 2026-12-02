# LandingPage (from `@once-ui-system/blocks`)
Landing page drawn from a landing.plan.json
- plan: LandingPlan
- renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode
- renderCustom?: (section: LandingSectionPlan, index: number) => ReactNode
- resolveHref?: SectionBaseProps["resolveHref"]

## Types

```ts
type LandingPlan = { $schema?: string; version: number; product: string; starter?: boolean; world: LandingWorld; structure: LandingStructureId; style?: LandingStyle; masthead?: string[]; sections: LandingSectionPlan[] }
type LandingSectionPlan = { id?: string; type: LandingSectionType; name?: string; layout?: string; label?: string; note?: string; artwork?: string; props?: Record<string, unknown> }
// type LandingSectionType is one of these strings: about hero custom features stats gallery testimonials team pricing faq logos cta contact
type LandingStructureId = "document" | "scene" | "editorial"
type LandingStyle = { theme?: "light" | "dark"; brandSeed?: string; accentSeed?: string; neutralSeed?: string; border?: "rounded" | "playful" | "conservative"; fonts?: { heading?: string; body?: string; label?: string; code?: string } }
type LandingWorld = { place: string; vibe?: string; vocabulary?: string[] }
type SectionBaseProps = { layout?: string; width?: string; eyebrow?: string; title?: string; description?: string; resolveHref?: (href: string) => string }
```
