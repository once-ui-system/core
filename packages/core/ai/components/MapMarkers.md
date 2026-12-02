# MapMarkers (from `@once-ui-system/core/map`)
Markers from data, clustered, one active
- items: readonly T[]
- renderItem?: (item: T) => React.ReactNode
- activeId?: string
- cluster?: boolean | MapClusterOptions = false
- renderCluster?: (cluster: { items: T[]; position: LngLat; zoomIn: () => void; }) => React.ReactNode
- clusterLabel?: (count: number) => string = (count) => `${count} places, zoom in`

## Types

```ts
type LngLat = { [key: number]?: number }
type MapClusterOptions = { radius?: number; maxZoom?: number; minPoints?: number }
```
