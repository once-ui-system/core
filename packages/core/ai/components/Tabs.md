# Tabs
Horizontal or vertical tabs that switch between panels by value — settings sections and grouped views
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Tabs that change the URL: use PageTabs
- value, defaultValue?: string
- onValueChange?: (value: string, details?: ChangeDetails) => void
- orientation?: "horizontal" | "vertical" = horizontal
- activation?: "automatic" | "manual" = automatic
- children?: ReactNode

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
