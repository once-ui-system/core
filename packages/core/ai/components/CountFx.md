# CountFx (from `@once-ui-system/fx`)
Animated number that counts or rolls to its value — stats and prices; speed in ms
Extends Text.
Mixins: CommonProps, LeafProps, TextProps.
- value: number
- duration?: number = 1000
- easing?: "linear" | "ease-out" | "ease-in-out" | "out-quart"
- format?: (value: number) => string
- separator?: string
- decimals, from?: number
- effect?: "simple" | "wheel" | "smooth" | "roll" = simple
- motionBlur?: number = 1
- direction?: "up" | "down"
- children?: React.ReactNode
- opacity?: Opacity

## Types

```ts
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
