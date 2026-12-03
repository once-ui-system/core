# StylePanelFonts (from `@once-ui-system/blocks`)
StylePanel row: font pairings as tiles drawn in their faces, with a One by one escape to the host's pickers
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- pairs?: readonly StylePanelFontPair[] = []
- value?: string
- onValueChange?: (value: string) => void
- more?: ReactNode
- defaultMoreOpen?: boolean = false
- label, hint?: ReactNode | false

## Types

```ts
type StylePanelFontPair = { value: string; label: ReactNode; heading: string; description?: ReactNode }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
