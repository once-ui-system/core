# MascotLoader
App splash: the product's mascot hops while loading
Mixins: LeafProps.
- seed?: string | number = once-ui
- mascot?: Omit<MascotProps, "seed" | "size" | "state" | "mood" | "shadow" | "poke">
- size?: number | string = 128
- done?: boolean = false
- waitAfter?: number = 4000
- status?: ReactNode
- onComplete?: () => void
- aria-label?: string

## Types

```ts
type MascotProps = Mascot props
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
