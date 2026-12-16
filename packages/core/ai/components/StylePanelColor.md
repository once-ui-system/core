# StylePanelColor (from `@once-ui-system/blocks`)
StylePanel group with the Brand, Accent and Neutral rows; inside a StylePanelRoot
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- title, description?: ReactNode | false
- rows?: StylePanelVisibility["color"]
- customColors?: StylePanelCustomColors

## Types

```ts
type StylePanelCustomColors = false | true | readonly ("neutral" | StylePanelSchemeRow)[]
type StylePanelSchemeRow = "brand" | "accent"
type StylePanelVisibility = { page?: { section?: boolean; theme?: boolean; shape?: boolean }; color?: { section?: boolean; brand?: boolean; accent?: boolean; neutral?: boolean; tint?: boolean; }; solidStyle?: { section?: boolean; solid?: boolean; effect?: boolean }; bodyText?: { section?: boolean; size?: boolean; lineHeight?: boolean }; advanced?: { section?: boolean; surface?: boolean; density?: boolean; scaling?: boolean; dataStyle?: boolean; transition?: boolean; } }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
