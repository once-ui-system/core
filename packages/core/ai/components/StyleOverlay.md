# StyleOverlay (from `@once-ui-system/blocks`)
Wraps a trigger (an IconButton) that opens StylePanel in a floating side panel; fits CodeBlock's actions
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- iconButtonProps?: Partial<React.ComponentProps<typeof IconButton>>
- children: React.ReactNode
- zIndex?: DisplayProps["zIndex"] = 2

## Types

```ts
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
type UserSelect = "text" | "auto" | "none" | "all"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
