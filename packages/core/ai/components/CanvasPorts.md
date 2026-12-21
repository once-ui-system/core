# CanvasPorts (from `@once-ui-system/core/canvas`)
A graph node's in and out ports
- node: GraphNode
- showLabels?: boolean = true

## Types

```ts
type GraphNode = { id: string; label?: string; ports: GraphPort[]; x: number; y: number; width: number; height: number; rotation?: number }
type GraphPort = { id: string; direction: "in" | "out"; side?: PortSide; offset?: number; type?: string; label?: string; multiple?: boolean }
type PortSide = "top" | "right" | "bottom" | "left"
```
