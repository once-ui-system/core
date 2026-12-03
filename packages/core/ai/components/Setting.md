# Setting
Settings row: label and description left, one control right; `axes` for X/Y pairs, `control` and `open` for a group
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- label, description, info?: React.ReactNode
- controlWidth, axisWidth?: number | CSSUnit
- children, control?: ReactNode
- variant?: "default" | "pill"
- axes?: { label: React.ReactNode; control: React.ReactNode }[]
- open?: boolean

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
