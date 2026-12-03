# MapArea (from `@once-ui-system/core/map`)
Polygon or GeoJSON zones
- points?: readonly LngLat[]
- data?: MapAreaData
- tone?: MapTone = brand
- opacity?: number = 0.2
- outline?: "solid" | "dashed" | "none" = solid
- width?: number = 2
- onSelect?: () => void

## Types

```ts
type LngLat = { [key: number]?: number }
type MapAreaData = Exclude<GeoJSONSourceSpecification["data"], string>
// type MapTone is one of these strings: neutral brand accent info danger warning success
```
