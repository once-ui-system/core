# Mascot
Animated assistant character: one-color shape with eyes; states, moods, pulses with audio
Mixins: LeafProps.
- working?: "cube" | "d20"
- effects?: boolean | MascotEffect[]
- poke, canonical, shadow, brows, cheeks?: boolean
- state?: MascotState
- mood?: MascotMood
- seed?: string | number
- accessory?: MascotAccessory | MascotAccessory[] | React.ReactNode
- accessoryColor?: string | Partial<Record<MascotAccessory, string>>
- accessoryMark, username, skinSource, aria-label, bodyPath, eyeColor?: string
- layers?: readonly MascotIdentityLayer[]
- faceAccessory?: React.ReactNode
- lookAt?: "pointer" | "center" | { x: number; y: number }
- level, roundness, aspect, eyeSize, eyeSpacing, eyeHeight?: number
- source?: AudioLevelSource | null
- size?: "s" | "m" | "l" | "xl" | number | CSSUnit
- color?: "brand" | "accent" | "neutral" | (string & {})
- surface?: "glossy" | "matte" | "flat" | "glass"
- eyes?: "tile" | "pill" | "round" | "wide" | "dot" | { path: string }
- mouth?: "none" | "smile" | "dot" | "line"
- personality?: "calm" | "default" | "bouncy"
- sides?: "classic" | "tints" | "mono" | Partial<Record<"top" | "front" | "right" | "bottom" | "back" | "left", string>>
- face?: "3d" | "flat"
- medium?: MascotMedium

## Types

```ts
type AudioLevelSource = HTMLMediaElement | MediaStream | AnalyserNode
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
// type MascotAccessory is one of these strings: key book camera box dumbbell scissors shoppingBag wrench badge antenna bow beanie headphones sprout helmet crown catEars partyHat cap hardHat chefHat beret topHat gradCap headband glasses scarf bowTie apron cup pottedPlant laptop paintbrush
// type MascotEffect is one of these strings: heartEyes starEyes laughEyes blush sweat tears anger hearts sparkles question
type MascotIdentityLayer = { d: string; fill?: string; stroke?: string; width?: number; cap?: "round" | "butt"; opacity?: number; transform?: string; clip?: boolean; place?: "back" | "on" | "front"; motion?: MascotLayerMotion; origin?: string }
// type MascotLayerMotion is one of these strings: float bob sway spin pulse flicker
// type MascotMedium is one of these strings: pixel vector fur plush clay lowpoly toon
// type MascotMood is one of these strings: neutral happy surprised sad skeptical wink focused determined love excited laughing embarrassed crying angry confused
type MascotState = "idle" | "listening" | "thinking" | "speaking" | "sleeping"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
