# StylePanel (from `@once-ui-system/blocks`)
Live theming controls for theme, colours, shape and density; or compose StylePanelRoot and its parts
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- size?: StylePanelSize
- labelWidth?: StylePanelLabelWidth
- hints, tiles, stacked?: boolean
- swatches?: StylePanelSwatchLayout
- visibility?: StylePanelVisibility
- value?: StylePanelRootProps["value"]
- onValueChange?: StylePanelRootProps["onValueChange"]
- labels?: StylePanelLabels
- customColors?: StylePanelCustomColors

## Types

```ts
type BodyLineHeight = "90" | "100" | "110" | "120"
type BodySize = "90" | "95" | "100" | "105" | "110"
type BorderStyle = "rounded" | "conservative" | "playful" | "sharp"
type ChartMode = "categorical" | "divergent" | "sequential"
type Density = "normal" | "compact" | "spacious"
// type NeutralColor is one of these strings: slate sand gray rose mint dusk
type ScalingSize = "90" | "95" | "100" | "105" | "110"
// type Schemes is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
// type ScrollerLabels: optional strings previous next
type SolidStyle = "flat" | "glow" | "plastic" | "cartoon"
type SolidType = "color" | "contrast" | "inverse"
type StylePanelCustomColors = false | true | readonly ("neutral" | StylePanelSchemeRow)[]
type StylePanelCustomLabels = { swatch?: (row: StylePanelSchemeRow) => string; picker?: (row: StylePanelSchemeRow) => string; description?: (seed: string, row: StylePanelSchemeRow) => ReactNode; remove?: string; neutral?: StylePanelNeutralCustomLabels }
type StylePanelFontLabels = { more?: ReactNode; sample?: string }
type StylePanelGroupLabels = { page?: StylePanelHeading; color?: StylePanelHeading; solidStyle?: StylePanelHeading; bodyText?: StylePanelHeading; advanced?: StylePanelHeading; look?: StylePanelHeading; shape?: StylePanelHeading; fonts?: StylePanelHeading; fineTune?: StylePanelHeading }
type StylePanelHeading = { title?: ReactNode; description?: ReactNode }
type StylePanelLabelWidth = undefined | number | "s" | "xl" | "l" | "m" | "xs" | "0" | "1" | "2" | "4" | "8" | "12" | "16" | "20" | "24" | "32" | "40" | "48" | "56" | "64" | "72" | "80" | "104" | "128" | "160" | `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type StylePanelLabels = { groups?: StylePanelGroupLabels; rows?: StylePanelRowLabels; options?: StylePanelOptionLabels; names?: StylePanelNameLabels; swatches?: StylePanelSwatchLabels; themeSwitcher?: ThemeSwitcherLabels; scroller?: ScrollerLabels; custom?: StylePanelCustomLabels; hints?: StylePanelRowLabels; tiles?: StylePanelTileLabels; fonts?: StylePanelFontLabels }
type StylePanelNameLabels = { shapes?: Partial<Record<BorderStyle, string>>; schemes?: Partial<Record<Schemes, string>>; neutrals?: Partial<Record<NeutralColor, string>> }
type StylePanelNeutralCustomLabels = { swatch?: string; picker?: string; description?: (seed: string) => ReactNode }
type StylePanelOptionLabels = { solid?: Partial<Record<SolidType, ReactNode>>; effect?: Partial<Record<SolidStyle, ReactNode>>; surface?: Partial<Record<SurfaceStyle, ReactNode>>; tint?: Partial<Record<TintStyle, ReactNode>>; transition?: Partial<Record<TransitionStyle, ReactNode>>; dataStyle?: Partial<Record<ChartMode, ReactNode>>; density?: Partial<Record<Density, ReactNode>>; scaling?: (value: ScalingSize) => ReactNode; scalingNames?: Partial<Record<ScalingSize, ReactNode>>; bodySize?: (value: BodySize) => ReactNode; bodyLineHeight?: (value: BodyLineHeight) => ReactNode }
type StylePanelRootProps = StylePanelRoot props
type StylePanelRowLabels = { theme?: ReactNode; shape?: ReactNode; brand?: ReactNode; accent?: ReactNode; neutral?: ReactNode; tint?: ReactNode; solid?: ReactNode; effect?: ReactNode; surface?: ReactNode; density?: ReactNode; scaling?: ReactNode; transition?: ReactNode; dataStyle?: ReactNode; bodySize?: ReactNode; bodyLineHeight?: ReactNode; fonts?: ReactNode }
type StylePanelSchemeRow = "brand" | "accent"
type StylePanelSize = "s" | "m"
type StylePanelSwatchLabels = { shape?: (name: string) => string; scheme?: (name: string, row: StylePanelSchemeRow) => string; neutral?: (name: string) => string }
type StylePanelSwatchLayout = "wrap" | "scroll"
// type StylePanelTileLabels: optional strings sample
type StylePanelVisibility = { page?: { section?: boolean; theme?: boolean; shape?: boolean }; color?: { section?: boolean; brand?: boolean; accent?: boolean; neutral?: boolean; tint?: boolean; }; solidStyle?: { section?: boolean; solid?: boolean; effect?: boolean }; bodyText?: { section?: boolean; size?: boolean; lineHeight?: boolean }; advanced?: { section?: boolean; surface?: boolean; density?: boolean; scaling?: boolean; dataStyle?: boolean; transition?: boolean; } }
type SurfaceStyle = "glass" | "filled" | "translucent"
// type ThemeSwitcherLabels: optional strings system dark light
type TintStyle = "neutral" | "brand" | "accent"
type TransitionStyle = "none" | "all" | "micro" | "macro"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
