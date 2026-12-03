# StatusIndicator
Small status dot (online, error, warning) by palette hue; `pulse` adds a pulsing ring for a live state
Mixins: LeafProps.
- size?: TShirtSizes = m
- scheme?: StatusIndicatorScheme = blue
- pulse?: boolean = false
- tone?: Tone
- pulseSize?: string | number

## Types

```ts
// type StatusIndicatorScheme is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan slate sand gray rose mint dusk
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

## Gotchas

- StatusIndicator takes scheme="green" | "red" | "orange" | "sand" etc., a fixed palette hue, or tone="success" | "danger" | "brand" etc., a theme role that follows the theme; not color, its 2.x name, and not variant. Avatar's statusIndicator is { scheme } or { tone }.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
