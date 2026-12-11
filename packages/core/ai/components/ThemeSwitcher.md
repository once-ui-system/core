# ThemeSwitcher
Light, dark and system theme toggle, optionally collapsed to the active one
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- value?: Theme
- onValueChange?: (theme: Theme) => void
- collapsed?: boolean
- direction?: "row" | "column" = row
- labels?: ThemeSwitcherLabels
- semantics?: "toggle" | "radio" = toggle
- tone?: Tone = neutral

## Types

```ts
type Theme = "dark" | "light" | "system"
// type ThemeSwitcherLabels: optional strings system dark light
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
