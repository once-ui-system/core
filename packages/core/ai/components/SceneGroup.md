# SceneGroup (from `@once-ui-system/core/scene`)
3D children that move together; ref to animate
- onClick, onPointerEnter, onPointerLeave?: () => void
- position, rotation?: Vec3
- scale?: number | Vec3
- visible?: boolean
- name?: string
- children?: React.ReactNode

## Types

```ts
type Vec3 = { [key: number]?: number }
```
