# EmptyState
Empty view: visual, title, action
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- visual, description, action, secondaryAction?: ReactNode
- icon?: IconName
- kind?: StateKind = empty
- title: ReactNode
- size?: EmptyStateSize = m
- titleAs?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" = h2

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type EmptyStateSize = "s" | "l" | "m"
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type StateKind = "error" | "empty" | "notFound" | "offline" | "denied"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
