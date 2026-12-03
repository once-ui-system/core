# Reactions
Reaction chips with counts, picker and burst, for posts and chat
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- options: ReactionOption[]
- counts?: Record<string, number>
- value, defaultValue?: ReactionValue
- onValueChange?: (value: ReactionValue, change: ReactionChange) => void
- multiple, showAll, defaultOpen, disabled?: boolean = false
- picker?: boolean = true
- open?: boolean
- onOpenChange?: (open: boolean) => void
- effect?: "burst" | "float" | "none" = burst
- size?: "s" | "m" | "l" = m
- renderGlyph?: (option: ReactionOption) => ReactNode
- addLabel?: string = Add reaction
- aria-label?: string
- renderCount?: (count: number, value: string) => ReactNode

## Types

```ts
type ReactionChange = { option: ReactionOption; selected: boolean }
// type ReactionMotion is one of these strings: pop none spin flicker beat nod shake droop wave bounce
type ReactionOption = { value: string; label?: string; emoji?: string; src?: string; motion?: ReactionMotion }
type ReactionValue = null | string | string[]
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
