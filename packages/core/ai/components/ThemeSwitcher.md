# ThemeSwitcher
Light, dark and system theme toggle, optionally collapsed to the active one
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- value?: Theme
- onValueChange?: (theme: Theme) => void
- collapsed?: boolean
- direction?: "row" | "column" = row
- labels?: ThemeSwitcherLabels
- semantics?: "toggle" | "radio" = toggle

## Types

```ts
type Theme = "dark" | "light" | "system"
type ThemeSwitcherLabels = { system?: string; dark?: string; light?: string }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
