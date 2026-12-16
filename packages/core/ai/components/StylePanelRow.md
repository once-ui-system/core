# StylePanelRow (from `@once-ui-system/blocks`)
Labelled StylePanel row for a control of the host's own
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- label, hint?: ReactNode | false
- hintFor?: keyof StylePanelRowLabels
- above?: boolean = false

## Types

```ts
type StylePanelRowLabels = { theme?: ReactNode; shape?: ReactNode; brand?: ReactNode; accent?: ReactNode; neutral?: ReactNode; tint?: ReactNode; solid?: ReactNode; effect?: ReactNode; surface?: ReactNode; density?: ReactNode; scaling?: ReactNode; transition?: ReactNode; dataStyle?: ReactNode; bodySize?: ReactNode; bodyLineHeight?: ReactNode; fonts?: ReactNode }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
