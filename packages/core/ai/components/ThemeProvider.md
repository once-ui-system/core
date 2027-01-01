# ThemeProvider
Root provider for theme and style, persisted; read and set with useTheme and useStyle
- theme, defaultTheme?: Theme = system
- neutral?: NeutralColor | "custom"
- brand, accent?: Schemes | "custom"
- solid?: SolidType
- solidStyle?: SolidStyle
- border?: BorderStyle
- surface?: SurfaceStyle
- tint?: TintStyle
- emphasis?: EmphasisStyle
- transition?: TransitionStyle
- scaling?: ScalingSize
- density?: Density
- bodySize?: BodySize
- bodyLineHeight?: BodyLineHeight
- desktopSize, tabletSize, mobileSize?: DeviceFontSize
- cursorInteractive?: InteractiveCursor
- cursor?: CursorPresetValue
- brandSeed, accentSeed, neutralSeed?: string
- brandScale, accentScale, neutralScale?: ThemedSchemeScale
- pageBackground, surfaceBackground?: ThemeColor
- ink?: ThemeInk
- typography?: TypographyConfig
- children: React.ReactNode
- persistence?: StylePersistence = local

## Types

```ts
type BodyLineHeight = "90" | "100" | "110" | "120"
type BodySize = "90" | "95" | "100" | "105" | "110"
type BorderStyle = "rounded" | "conservative" | "playful" | "sharp"
type CursorPresetValue = "rounded" | "dot" | "system" | "soft"
type Density = "normal" | "compact" | "spacious"
// type DeviceFontSize is one of these strings: 16 13 14 15 17 18
type EmphasisStyle = "solid" | "soft"
type InteractiveCursor = "default" | "pointer"
// type NeutralColor is one of these strings: slate sand gray rose mint dusk
type ScalingSize = "90" | "95" | "100" | "105" | "110"
// type SchemeRampWeight is one of these strings: 100 1200 200 300 400 500 600 700 800 900 1000 1100
type SchemeScale = Partial< Record<SchemeRampWeight | "600-15" | "600-30" | "600-50", string> >
type SchemeScaleByTheme = { light?: SchemeScale; dark?: SchemeScale }
// type Schemes is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
type SolidStyle = "flat" | "glow" | "plastic" | "cartoon"
type SolidType = "color" | "contrast" | "inverse"
type StylePersistence = "local" | "none" | StylePersistenceAdapter
type StylePersistenceAdapter = { get?: (key: string) => string | null; set: (key: string, value: string) => void | Promise<void>; remove?: (key: string) => void | Promise<void> }
type SurfaceStyle = "glass" | "filled" | "translucent"
type Theme = "dark" | "light" | "system"
type ThemeColor = string | { light?: string | undefined; dark?: string | undefined; }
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
