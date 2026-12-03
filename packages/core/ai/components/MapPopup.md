# MapPopup (from `@once-ui-system/core/map`)
Card above a map position; Escape closes
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- position: LngLat
- children: React.ReactNode
- onClose?: () => void
- gap?: number = 40
- closeLabel?: string = Close

## Types

```ts
type LngLat = { [key: number]?: number }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
