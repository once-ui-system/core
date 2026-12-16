# Breadcrumbs
Trail of links to the current page, with the last marked current and long trails collapsed
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- items: BreadcrumbItem[]
- separator?: ReactNode = <Icon name="chevronRight" size="xs" className={dirStyles.mirror} />
- maxItems?: number
- aria-label?: string

## Types

```ts
type BreadcrumbItem = { label: ReactNode; href?: string; prefixIcon?: IconName }
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
