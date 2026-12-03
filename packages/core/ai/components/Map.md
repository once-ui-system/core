# Map (from `@once-ui-system/core/map`)
Themed map on free tiles, React markers (needs maplibre-gl)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- viewport, defaultViewport?: MapViewport
- onViewportChange?: (viewport: MapViewport) => void
- bounds?: readonly LngLat[]
- boundsPadding, boundsMaxZoom, minZoom, maxZoom?: number
- mapStyle?: MapStyle
- tint, controls, interactive, cooperativeGestures?: boolean
- projection?: MapProjection
- buildings?: MapBuildings
- onMapClick?: (position: LngLat) => void
- onMapLoad?: (map: MapLibreMap) => void
- workerUrl?: string
- transformRequest?: MapOptions["transformRequest"]
- labels?: Partial<MapLabels>
- children?: React.ReactNode

## Types

```ts
type LngLat = { [key: number]?: number }
type MapBuildings = "flat" | "3d"
type MapLabels = { map: string; zoomIn: string; zoomOut: string; unavailable: string }
type MapProjection = "globe" | "mercator"
type MapStyle = string | StyleSpecification | { light: MapStyleSource; dark: MapStyleSource; }
type MapStyleSource = string | StyleSpecification
type MapViewport = { center: LngLat; zoom: number; bearing?: number; pitch?: number }
```

## Gotchas

- Positions are [longitude, latitude], not [lat, lng]. Map needs a height (or fill inside a sized parent); it shadows the global Map, so import it as another name in a file that also uses new Map().

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
