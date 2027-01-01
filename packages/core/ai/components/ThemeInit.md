# ThemeInit
Head script that applies the theme before first paint, so it never flashes
- config: ThemeInitConfig
- dataStyle?: { mode?: ChartMode }

## Types

```ts
type BodyLineHeight = "90" | "100" | "110" | "120"
type BodySize = "90" | "95" | "100" | "105" | "110"
type BorderStyle = "rounded" | "conservative" | "playful" | "sharp"
type ChartMode = "categorical" | "divergent" | "sequential"
type CursorPresetValue = "rounded" | "dot" | "system" | "soft"
type Density = "normal" | "compact" | "spacious"
// type DeviceFontSize is one of these strings: 16 13 14 15 17 18
type EmphasisStyle = "solid" | "soft"
type InteractiveCursor = "default" | "pointer"
// type NeutralColor is one of these strings: slate sand gray rose mint dusk
type OnceUIStyleConfig = { theme?: Theme; defaultTheme?: Theme; neutral?: NeutralColor | "custom"; brand?: Schemes | "custom"; accent?: Schemes | "custom"; solid?: SolidType; solidStyle?: SolidStyle; border?: BorderStyle; surface?: SurfaceStyle; tint?: TintStyle; emphasis?: EmphasisStyle; transition?: TransitionStyle; scaling?: ScalingSize; density?: Density; bodySize?: BodySize; bodyLineHeight?: BodyLineHeight; desktopSize?: DeviceFontSize; tabletSize?: DeviceFontSize; mobileSize?: DeviceFontSize; cursorInteractive?: InteractiveCursor; cursor?: CursorPresetValue; brandSeed?: string; accentSeed?: string; neutralSeed?: string; brandScale?: ThemedSchemeScale; accentScale?: ThemedSchemeScale; neutralScale?: ThemedSchemeScale; pageBackground?: ThemeColor; surfaceBackground?: ThemeColor; ink?: ThemeInk; typography?: TypographyConfig }
type ScalingSize = "90" | "95" | "100" | "105" | "110"
// type SchemeRampWeight is one of these strings: 100 1200 200 300 400 500 600 700 800 900 1000 1100
type SchemeScale = Partial< Record<SchemeRampWeight | "600-15" | "600-30" | "600-50", string> >
type SchemeScaleByTheme = { light?: SchemeScale; dark?: SchemeScale }
// type Schemes is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
type SolidStyle = "flat" | "glow" | "plastic" | "cartoon"
type SolidType = "color" | "contrast" | "inverse"
type SurfaceStyle = "glass" | "filled" | "translucent"
type Theme = "dark" | "light" | "system"
type ThemeColor = string | { light?: string | undefined; dark?: string | undefined; }
type ThemeInitAttributeConfig = { theme: string; brand: string; accent: string; neutral: string; solid: string; "solid-style": string; border: string; surface: string; transition: string; scaling: string; "viz-style": string }
type ThemeInitConfig = OnceUIStyleConfig | ThemeInitAttributeConfig
type ThemeInk = { light?: string; dark?: string }
type ThemedSchemeScale = Partial<Record<SchemeRampWeight | "600-15" | "600-30" | "600-50", string>> | SchemeScaleByTheme
type TintStyle = "neutral" | "brand" | "accent"
type TransitionStyle = "none" | "all" | "micro" | "macro"
type TypographyConfig = Partial<Record<TypographyFamily, TypographyFamilyConfig>>
type TypographyFamily = "body" | "code" | "label" | "display" | "heading"
type TypographyFamilyConfig = { xl?: TypographyStyle; l?: TypographyStyle; m?: TypographyStyle; s?: TypographyStyle; xs?: TypographyStyle; weight?: Partial<Record<TypographyWeight, number | string>>; lineHeight?: number | string; letterSpacing?: string }
type TypographyMeasures = { size?: number | string; lineHeight?: number | string; letterSpacing?: string }
type TypographyStyle = { m?: TypographyMeasures; s?: TypographyMeasures; size?: number | string; lineHeight?: number | string; letterSpacing?: string }
type TypographyWeight = "strong" | "default" | "normal" | "medium"
```
