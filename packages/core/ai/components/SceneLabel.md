# SceneLabel (from `@once-ui-system/core/scene`)
HTML pinned to a 3D point
- position?: Vec3 = [0, 0, 0]
- anchor?: "center" | "top" | "bottom" | "left" | "right" = bottom
- hideBehind?: boolean = true
- children: React.ReactNode
- className?: string
- style?: React.CSSProperties

## Types

```ts
type Vec3 = { [key: number]?: number }
```
