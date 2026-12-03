# Reaction
One emoji or image reaction with its own gesture (beat, nod…)
- value: string
- label, emoji, src?: string
- motion?: ReactionMotion
- size?: "s" | "m" | "l" | "xl" = m
- trigger?: "hover" | "loop" | "manual" = hover
- playKey?: number | string
- decorative?: boolean = false
- children?: React.ReactNode

## Types

```ts
// type ReactionMotion is one of these strings: pop none spin flicker beat nod shake droop wave bounce
```
