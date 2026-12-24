# Sidebar
Resizable app sidebar that folds to an icon rail and is a drawer on phones
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- collapsible?: SidebarCollapsible
- resizable, expandOnHover, defaultCollapsed, collapsed?: boolean
- railWidth, defaultWidth, width, minWidth, maxWidth?: number
- labels?: { resize?: string; menu?: string }
- mobileSide?: "left" | "bottom"
- mobileSize?: "s" | "m" | "l" | "full"
- onWidthChange?: (width: number) => void
- onCollapsedChange?: (collapsed: boolean) => void
- persist?: string
- shortcut?: string | false
- mobileBelow?: "xs" | "s" | "m" | "l" | false

## Types

```ts
type SidebarCollapsible = false | "rail" | "offcanvas"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
