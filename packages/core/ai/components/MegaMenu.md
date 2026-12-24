# MegaMenu
Top navigation with dropdown panels of grouped links; `collapseBelow` stacks them as accordions
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- menuGroups: MenuGroup[]
- className?: string
- collapseBelow?: Breakpoint | "always"
- collapseAs?: "accordion" | "drill" = accordion
- onClose?: () => void
- panelTransition?: "scale" | "fade" | "slide" | "none"

## Types

```ts
type Breakpoint = "s" | "xl" | "l" | "m" | "xs"
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type MenuGroup = { id: string; label: ReactNode; suffixIcon?: IconName; href?: string; selected?: boolean; sections?: MenuSection[]; content?: ReactNode }
type MenuLink = { label: ReactNode; href: string; icon?: IconName; description?: ReactNode; selected?: boolean }
type MenuSection = { title?: ReactNode; links: MenuLink[] }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
