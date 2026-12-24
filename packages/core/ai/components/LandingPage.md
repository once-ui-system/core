# LandingPage (from `@once-ui-system/blocks`)
Placeholder from a landing.plan.json; build the real page by hand
- plan: LandingPlan
- renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode
- renderCustom?: (section: LandingSectionPlan, index: number) => ReactNode
- resolveHref?: SectionBaseProps["resolveHref"]
- renderEffect?: RenderLandingEffect

## Types

```ts
// type ButtonHover is one of these strings: glow pulse pixel sweep rise shine
type LandingAccent = "reveal" | "count" | "letter" | "tilt"
type LandingEffectRequest = { name: string; props: Record<string, unknown>; slot: "stage" | "moment" }
type LandingMomentPlan = { line: string; note?: string; after?: string; effect: string; props?: Record<string, unknown>; fallback?: { effect: string; props?: Record<string, unknown> } }
type LandingMotion = { stage?: LandingStagePlan; proof?: LandingProofMotion; show?: LandingShowMotion; moment?: LandingMomentPlan; accents?: LandingAccent[] }
type LandingPlan = { $schema?: string; version: number; product: string; starter?: boolean; world: LandingWorld; structure: LandingStructureId; style?: LandingStyle; masthead?: string[]; preset?: LandingPresetWords; motion?: LandingMotion; sections: LandingSectionPlan[] }
type LandingPresetWords = { world: string; purpose: string; rendering: string }
type LandingProofMotion = "marquee" | "carousel" | "still"
type LandingSectionPlan = { id?: string; type: LandingSectionType; name?: string; layout?: string; label?: string; note?: string; artwork?: string; props?: Record<string, unknown> }
// type LandingSectionType is one of these strings: about hero custom features stats gallery testimonials team pricing faq logos cta contact comparison
type LandingShowMotion = "track" | "still" | "bento" | "pinned"
type LandingStagePlan = { side?: "right" | "left" | "behind"; effect: string; props?: Record<string, unknown>; fallback?: { effect: string; props?: Record<string, unknown> } }
type LandingStructureId = "document" | "scene" | "editorial" | "cinema" | "tour"
type LandingStyle = { theme?: "light" | "dark"; brandSeed?: string; accentSeed?: string; neutralSeed?: string; border?: "rounded" | "playful" | "conservative"; pageBackground?: string; surfaceBackground?: string; fonts?: { heading?: string; body?: string; label?: string; code?: string }; ctaHover?: ButtonHover }
type LandingWorld = { place: string; vibe?: string; vocabulary?: string[]; object?: string; form?: string }
type RenderLandingEffect = (request: LandingEffectRequest) => ReactNode
type SectionBaseProps = { layout?: string; width?: string; backdrop?: string; spacing?: string; align?: string; eyebrow?: string; title?: string; description?: string; resolveHref?: (href: string) => string }
```
