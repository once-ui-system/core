# Scene (from `@once-ui-system/core/scene`)
Themed 3D viewport: orbit or turntable, studio lights, floor shadow (needs three)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- camera?: SceneCamera
- controls?: SceneControls
- autoRotateSpeed, maxPixelRatio?: number
- zoom, shadows?: boolean
- lighting?: SceneLighting
- floor?: boolean | "shadow" | "grid"
- onSceneLoad?: (context: SceneContextValue) => void
- labels?: Partial<SceneLabels>
- children?: React.ReactNode

## Types

```ts
type Color = string | number | ColorInstance | ArrayLike<number> | Record<string, any>
type SceneCamera = { position?: Vec3; target?: Vec3; fov?: number }
type SceneColor = string & {} | `--${string}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}`
type SceneContextValue = { three: ThreeModule; scene: Three.Scene; camera: Three.PerspectiveCamera; renderer: Three.WebGLRenderer; container: HTMLDivElement; invalidate: () => void; color: (color: SceneColor) => { color: Three.Color; alpha: number }; themeVersion: number; theme: "light" | "dark"; reducedMotion: boolean; onFrame: (callback: (frame: SceneFrame) => void) => () => void; addPickable: (object: Three.Object3D, handlers: ScenePointerHandlers) => () => void; loadModel: (src: string) => Promise<Three.Object3D> }
type SceneControls = "none" | "orbit" | "turntable"
type SceneFrame = { delta: number; elapsed: number }
type SceneLabels = { scene: string; unavailable: string }
type SceneLighting = "none" | "neutral" | "studio"
type ScenePointerHandlers = { onClick?: () => void; onPointerEnter?: () => void; onPointerLeave?: () => void }
type ThreeModule = typeof import("three")
type Vec3 = { [key: number]?: number }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
