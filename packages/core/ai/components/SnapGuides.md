# SnapGuides (from `@once-ui-system/core/canvas`)
Alignment lines and gaps from snapRect
- guides: CanvasGuide[]
- showGaps?: boolean = true
- formatGap?: (gap: number) => string

## Types

```ts
type CanvasGuide = { axis: "x" | "y"; at: number; start: number; end: number; gap?: number }
```
