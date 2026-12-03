# SceneMesh (from `@once-ui-system/core/scene`)
3D shape in theme colours
- onClick, onPointerEnter, onPointerLeave?: () => void
- position, rotation?: Vec3
- scale?: number | Vec3
- visible?: boolean
- name?: string
- geometry?: SceneGeometry = box
- args?: readonly number[]
- color?: SceneColor = neutral-medium
- emissive?: SceneColor
- emissiveIntensity?: number
- metalness?: number = 0.1
- roughness?: number = 0.5
- opacity?: number = 1
- wireframe?: boolean = false
- shadow?: boolean = true
- children?: React.ReactNode

## Types

```ts
type SceneColor = string & {} | `--${string}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}`
// type SceneGeometry is one of these strings: circle box sphere cylinder cone capsule torus plane ring
type Vec3 = { [key: number]?: number }
```
