# MapCircle (from `@once-ui-system/core/map`)
Area in metres, e.g. a rough address
- position: LngLat
- radius: number
- tone?: MapTone = brand
- opacity?: number = 0.2

## Types

```ts
type LngLat = { [key: number]?: number }
// type MapTone is one of these strings: neutral brand accent info danger warning success
```
