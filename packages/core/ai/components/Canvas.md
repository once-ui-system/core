# Canvas (from `@once-ui-system/core/canvas`)
Infinite pan/zoom canvas for editors; CanvasItem, TransformHandles, SnapGuides
- children, controlsStart, overlay?: ReactNode
- view, defaultView?: CanvasView
- onViewChange?: (view: CanvasView) => void
- minZoom?: number = 0.05
- maxZoom?: number = 8
- wheel?: "pan" | "zoom" = pan
- panOnDrag?: boolean = false
- grid?: "dots" | "lines" | "none" = dots
- gridSize?: number = 16
- controls, shortcuts?: boolean = true
- fit?: CanvasRect | null
- fitKey?: string | number
- fitPadding?: number = 64
- fitMaxZoom?: number = 1
- onSelectionBox?: (rect: CanvasRect | null, info: CanvasSelectionBoxInfo) => void
- onBackgroundPointerDown?: ( event: React.PointerEvent<HTMLDivElement>, point: CanvasPoint, // biome-ignore lint/suspicious/noConfusingVoidType: a handler that returns nothing declines the gesture ) => boolean | void
- onBackgroundClick?: (event: React.PointerEvent<HTMLDivElement>, point: CanvasPoint) => void
- labels?: Partial<CanvasLabels>
- height?: CSSProperties["height"] = 100%
- className?: string
- style?: CSSProperties

## Types

```ts
type CanvasLabels = { canvas: string; zoomIn: string; zoomOut: string; resetZoom: string; fit: string }
type CanvasPoint = { x: number; y: number }
type CanvasRect = { x: number; y: number; width: number; height: number; rotation?: number }
type CanvasSelectionBoxInfo = { phase: "start" | "move" | "end"; additive: boolean }
type CanvasView = { x: number; y: number; zoom: number }
```
