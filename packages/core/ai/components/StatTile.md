# StatTile
Key number with its change
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- label, value: ReactNode
- icon?: IconName
- hint, chart?: ReactNode
- delta?: StatTileDelta
- tone?: "danger" | "warning" | "success" | "brand"
- href?: string
- loading?: boolean = false
- size?: "s" | "m" = m

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type StatTileDelta = { label: string; direction?: "up" | "down"; tone?: "success" | "danger" | "warning" | "neutral" }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
