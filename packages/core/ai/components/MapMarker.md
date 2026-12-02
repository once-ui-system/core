# MapMarker (from `@once-ui-system/core/map`)
React content at a map position
- position: LngLat
- children?: React.ReactNode
- anchor?: PositionAnchor = bottom
- offset?: [number, number]
- active, draggable?: boolean = false
- onDragEnd?: (position: LngLat) => void

## Types

```ts
type LngLat = { [key: number]?: number }
type PositionAnchor = "center" | "top" | "right" | "bottom" | "left" | `${"top" | "bottom"}-${"left" | "right"}`
```
