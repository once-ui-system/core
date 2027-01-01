# StyleScope
Site colours, theme and fonts on one subtree
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- config?: StyleScopeConfig = {}
- fonts?: StyleScopeFonts
- style?: React.CSSProperties
- children?: React.ReactNode

## Types

```ts
type BorderStyle = "rounded" | "conservative" | "playful" | "sharp"
type EmphasisStyle = "solid" | "soft"
// type NeutralColor is one of these strings: slate sand gray rose mint dusk
// type SchemeRampWeight is one of these strings: 100 1200 200 300 400 500 600 700 800 900 1000 1100
type SchemeScale = Partial< Record<SchemeRampWeight | "600-15" | "600-30" | "600-50", string> >
type SchemeScaleByTheme = { light?: SchemeScale; dark?: SchemeScale }
// type Schemes is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
type SolidStyle = "flat" | "glow" | "plastic" | "cartoon"
type SolidType = "color" | "contrast" | "inverse"
type StyleScopeConfig = { solid?: SolidType; border?: BorderStyle; neutral?: NeutralColor | "custom"; brand?: Schemes | "custom"; accent?: Schemes | "custom"; surface?: SurfaceStyle; solidStyle?: SolidStyle; brandSeed?: string; accentSeed?: string; neutralSeed?: string; brandScale?: ThemedSchemeScale; accentScale?: ThemedSchemeScale; neutralScale?: ThemedSchemeScale; pageBackground?: ThemeColor; surfaceBackground?: ThemeColor; ink?: ThemeInk; typography?: TypographyConfig; theme?: "light" | "dark" | "invert" | "system"; tint?: TintStyle; emphasis?: EmphasisStyle }
type StyleScopeFonts = Partial<Record<"heading" | "body" | "label" | "code", string>>
type SurfaceStyle = "glass" | "filled" | "translucent"
type ThemeColor = string | { light?: string | undefined; dark?: string | undefined; }
type ThemeInk = { light?: string; dark?: string }
type ThemedSchemeScale = Partial<Record<SchemeRampWeight | "600-15" | "600-30" | "600-50", string>> | SchemeScaleByTheme
type TintStyle = "neutral" | "brand" | "accent"
type TypographyConfig = Partial<Record<TypographyFamily, TypographyFamilyConfig>>
type TypographyFamily = "body" | "code" | "label" | "display" | "heading"
type TypographyFamilyConfig = { xl?: TypographyStyle; l?: TypographyStyle; m?: TypographyStyle; s?: TypographyStyle; xs?: TypographyStyle; weight?: Partial<Record<TypographyWeight, number | string>>; lineHeight?: number | string; letterSpacing?: string }
type TypographyMeasures = { size?: number | string; lineHeight?: number | string; letterSpacing?: string }
type TypographyStyle = { m?: TypographyMeasures; s?: TypographyMeasures; size?: number | string; lineHeight?: number | string; letterSpacing?: string }
type TypographyWeight = "strong" | "default" | "normal" | "medium"
```

## Gotchas

- A display face reaches Heading only through --font-heading: load it with next/font as variable: "--font-x", put that class on the StyleScope or above it, and pass fonts={{ heading: "var(--font-x)" }}. Never heading: "var(--font-heading)" (a variable that names itself is invalid, and headings fall back to the body sans). Check the first screenshot: are the headings in the display face?
- StyleScope sets a look but paints nothing: pageBackground and surfaceBackground only define the variables. A light paper card inside a dark page needs background="page" (or "surface") on the StyleScope itself, or its dark text sits on the dark page.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
