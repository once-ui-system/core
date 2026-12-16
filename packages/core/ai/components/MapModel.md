# MapModel (from `@once-ui-system/core/scene`)
3D glTF model on a Map, sized in metres
- position: LngLat
- src?: string
- object?: Three.Object3D
- heading, size, minPixelSize, altitude?: number
- color?: SceneColor
- onLoad?: (model: Three.Object3D) => void
- onError?: (error: unknown) => void

## Types

```ts
type LngLat = { [key: number]?: number }
type SceneColor = string & {} | `--${string}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}`
```
