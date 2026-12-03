# Banner (from `@once-ui-system/blocks`)
Full-width brand-coloured strip across the top of a page for an announcement
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- variant?: "solid" | "mesh" = solid
- meshColors?: ColorScheme[]
- link?: { label: ReactNode; href: string }
- dismissible?: boolean
- dismissKey, dismissLabel?: string

## Types

```ts
// type ColorScheme is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
