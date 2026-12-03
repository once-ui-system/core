# TransformHandles (from `@once-ui-system/core/canvas`)
Resize and rotate handles for a canvas selection
- rect: CanvasRect
- onTransform: (next: CanvasRect, info: CanvasTransformInfo) => void
- resizable, rotatable?: boolean = true
- keepRatio?: boolean = false
- minSize?: number = 1
- rotationStep?: number = 15
- handles?: ResizeHandle[]
- snap?: (rect: CanvasRect, handle: ResizeHandle) => CanvasRect
- sizeLabel?: ReactNode | false
- labels?: Partial<TransformHandlesLabels>
- className?: string

## Types

```ts
// type CanvasHandle is one of these strings: s rotate n ne e se sw w nw
type CanvasRect = { x: number; y: number; width: number; height: number; rotation?: number }
type CanvasTransformInfo = { handle: CanvasHandle; phase: "start" | "move" | "end"; start: CanvasRect }
// type ResizeHandle is one of these strings: s n ne e se sw w nw
type TransformHandlesLabels = { resize: string; rotate: string; handles: Record<ResizeHandle, string> }
```
