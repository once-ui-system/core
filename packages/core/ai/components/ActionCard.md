# ActionCard
Assistant result card: icon, title, status, body, footer actions; a proposed write waits on its one primary button
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- icon?: IconName
- title: ReactNode
- meta, children, footer?: ReactNode
- onPreview?: () => void
- previewLabel?: string = Preview

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
