# Schematic
Process schematic from data: pumps, valves, vessels and flow lines
- nodes: readonly SchematicNode[] = []
- links?: readonly SchematicLink[] = []
- viewBox?: [number, number, number, number]
- selected?: string
- onNodeSelect?: (id: string) => void
- minWidth?: number = 560
- aria-label: string
- labels?: Partial<SchematicLabels>

## Types

```ts
// type SchematicKind is one of these strings: box vessel tank pump valve exchanger turbine sensor
type SchematicLabels = { state: Record<SchematicState, string>; open: string; closed: string; stopped: string; flow: (from: string, to: string, link: SchematicLink) => string; flowsHeading: string }
type SchematicLink = { id?: string; from: string; to: string; via?: readonly [number, number][]; flow?: number; state?: SchematicState; label?: string }
type SchematicNode = { id: string; kind: SchematicKind; x: number; y: number; label: string; value?: string; state?: SchematicState; running?: boolean; open?: boolean; width?: number; height?: number; tag?: string }
type SchematicState = "warning" | "off" | "normal" | "alarm"
```
