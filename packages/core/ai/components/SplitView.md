# SplitView
Two panes with a draggable divider, collapsing to one below a breakpoint
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- leftPanel, rightPanel: ReactNode
- labels?: { left: string; right: string }
- collapseBelow?: BreakpointKey | false = s
- defaultPanel?: "left" | "right" = left
- defaultSplit?: number = 0.3
- minSplit?: number = 0.2
- maxSplit?: number = 0.8
- divider?: "line" | "gap" = line

## Types

```ts
type BreakpointKey = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
