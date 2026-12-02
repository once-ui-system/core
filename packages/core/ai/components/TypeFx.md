# TypeFx (from `@once-ui-system/fx`)
Typewriter that types and deletes a list of words; `mode="fade"` fades letters in instead
Extends Text.
Mixins: CommonProps, LeafProps, TextProps.
- words: string | string[]
- mode?: "type" | "fade"
- state?: FadeState
- charDuration, delay, hold?: number
- trigger?: "instant" | "custom"
- onTrigger?: (triggerFn: () => void) => void
- loop?: boolean
- children?: React.ReactNode
- opacity?: Opacity

## Types

```ts
type FadeState = "entering" | "visible" | "exiting"
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
