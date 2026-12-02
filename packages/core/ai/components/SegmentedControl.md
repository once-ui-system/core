# SegmentedControl
Pick one of 2–5 options from a row of buttons (billing period, view mode)
Extends Scroller.
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- buttons: ButtonOption[]
- value, defaultValue, className?: string
- onValueChange?: ( value: string, event: React.MouseEvent<HTMLButtonElement> | undefined, details?: ChangeDetails, ) => void
- disabled, compact?: boolean = false
- fillWidth, sliding, scroll?: boolean = true
- semantics?: "tabs" | "radio" = tabs
- style?: React.CSSProperties

## Scroller
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- children?: React.ReactNode
- direction?: "row" | "column"
- fadeColor?: BaseColor
- onItemClick, onActiveChange?: (index: number) => void
- radius?: RadiusSize
- labels?: ScrollerLabels
- auto?: boolean | ScrollerAuto
- controlPlacement?: ScrollTrackControlPlacement
- infinite, draggable, clip?: boolean
- markers?: boolean | "top" | "bottom"
- step, active?: number
- proximity?: boolean | number
- tile?: React.ComponentProps<typeof Column>

## Types

```ts
type BaseColor = "page" | "surface" | "overlay" | "transparent" | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
// type BuiltInIconName: the icon names listed under Types in every bundle
type ButtonOption = { value: string; description?: ReactNode; label?: ReactNode; style?: CSSProperties; className?: string; children?: ReactNode; horizontal?: "start" | "center" | "end" | "between"; flex?: FlexValue; radius?: RadiusSize; margin?: SpacingToken | number | CSSUnit | "auto"; marginLeft?: SpacingToken | number | CSSUnit | "auto"; marginRight?: SpacingToken | number | CSSUnit | "auto"; marginTop?: SpacingToken | number | CSSUnit | "auto"; marginBottom?: SpacingToken | number | CSSUnit | "auto"; marginX?: SpacingToken | number | CSSUnit | "auto"; marginY?: SpacingToken | number | CSSUnit | "auto"; top?: SpacingToken | number | CSSUnit; right?: SpacingToken | number | CSSUnit; bottom?: SpacingToken | number | CSSUnit; left?: SpacingToken | number | CSSUnit; fillWidth?: boolean; position?: CSSProperties["position"]; href?: string; disabled?: boolean; size?: TShirtSizes; corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"; variant?: "ghost" | "outline" | "subtle"; tone?: Tone; weight?: "default" | "strong"; rounded?: boolean; prefixIcon?: IconName; suffixIcon?: IconName; truncate?: boolean }
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
// type FlexValue is one of these strings: 0 1 2 3 4 8 12 5 6 7 9 10 11
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
// type RadiusSize is one of these strings: s xl l m xs none full
type ScrollTrackControlPlacement = `${"top" | "bottom"}-${"end" | "start" | "center" | "between"}`
type ScrollerAuto = { speed?: Speed; hover?: "slow" | "pause" | "none"; reverse?: boolean; gap?: number | string }
type ScrollerLabels = { previous?: string; next?: string }
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
type Speed = number | "medium" | "slow" | "fast"
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
