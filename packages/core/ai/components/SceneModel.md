# SceneModel (from `@once-ui-system/core/scene`)
glTF model, optionally in a theme colour
- onClick, onPointerEnter, onPointerLeave?: () => void
- position, rotation?: Vec3
- scale?: number | Vec3
- visible?: boolean
- name?: string
- src: string
- color?: SceneColor
- shadow?: boolean = true
- onLoad?: (model: Three.Object3D) => void
- onError?: (error: unknown) => void
- children?: React.ReactNode

## Types

```ts
type SceneColor = string & {} | `--${string}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}`
type Vec3 = { [key: number]?: number }
```
