# CanvasGraph (from `@once-ui-system/core/canvas`)
Nodes joined by edges on a Canvas; drag ports to connect
- nodes: GraphNode[]
- edges: GraphEdge[]
- onConnect: (edge: GraphEdge) => void
- onDisconnect?: (edgeId: string) => void
- canConnect?: (query: ConnectQuery) => boolean = defaultCanConnect
- onConnectEnd?: (info: { from: GraphEnd; at: CanvasPoint }) => void
- selectedEdge?: string | null = null
- onSelectEdge?: (edgeId: string | null) => void
- route?: EdgeRoute = curve
- edgeLabel?: (edge: GraphEdge) => ReactNode
- labels?: Partial<CanvasGraphLabels>
- children?: ReactNode

## Types

```ts
type CanvasGraphLabels = { connecting: (port: string) => string; target: (port: string) => string; noTarget: string; connected: (from: string, to: string) => string; cancelled: string; edges: string; edge: (from: string, to: string) => string }
type CanvasPoint = { x: number; y: number }
type ConnectQuery = { from: GraphEnd; to: GraphEnd; nodes: GraphNode[]; edges: GraphEdge[] }
type EdgeRoute = "step" | "curve" | "straight"
type GraphEdge = { id: string; from: GraphEnd; to: GraphEnd; label?: string; state?: "idle" | "active" | "error" }
type GraphEnd = { node: string; port: string }
type GraphNode = { id: string; label?: string; ports: GraphPort[]; x: number; y: number; width: number; height: number; rotation?: number }
type GraphPort = { id: string; direction: "in" | "out"; side?: PortSide; offset?: number; type?: string; label?: string; multiple?: boolean }
type PortSide = "top" | "right" | "bottom" | "left"
```
