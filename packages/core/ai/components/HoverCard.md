# HoverCard
Rich card on hover or focus of a trigger: beside it, following the pointer ("cursor", 2.x CursorCard) or over it ("cover")
Extends Animation.
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- placement?: Placement | "cursor" | "cover" = top
- cursorPlacement?: CursorFollowerProps["placement"]
- hideDelay?: number
- interactive, disabled?: boolean

## Animation
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- trigger?: ReactNode
- children: ReactNode
- fade, scale, blur, zoomIn, zoomOut?: number
- slideUp, slideDown, slideLeft, slideRight?: number | CSSUnit
- triggerType?: TriggerType = manual
- active?: boolean
- delay?: number = 0
- duration?: number = 300
- easing?: EasingCurve = ease-out
- transformOrigin?: string = center
- childrenPosition?: CSSProperties["position"] = absolute
- reverse, portal?: boolean = false
- touch?: "disable" | "enable" | "display" = enable
- placement?: Placement = top
- offsetDistance?: SpacingToken = 8

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type CursorFollowerProps = { trigger?: ReactNode; overlay?: ReactNode; placement?: CursorPlacement; className?: string; style?: React.CSSProperties }
type CursorPlacement = "top" | "right" | "bottom" | "left" | `${"top" | "bottom"}-${"left" | "right"}`
type EasingCurve = "bounce" | "linear" | "ease" | "spring" | `ease-${"in" | "out"}` | "ease-in-out"
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
type TriggerType = "hover" | "manual" | "click"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
