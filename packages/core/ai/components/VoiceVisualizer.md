# VoiceVisualizer
Voice chat orb or bars for idle, listening, thinking, speaking; follows audio level
Mixins: LeafProps.
- state?: VoiceState = idle
- variant?: "orb" | "bars" = orb
- level?: number
- source?: AudioLevelSource | null
- size?: "s" | "m" | "l" | "xl" = m
- tone?: "brand" | "accent" | "neutral" = brand
- bars?: number = 5
- aria-label?: string

## Types

```ts
type AudioLevelSource = HTMLMediaElement | MediaStream | AnalyserNode
type VoiceState = "idle" | "listening" | "thinking" | "speaking"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
