# WorkingIndicator
AI working line: mark loader plus cycling verbs (Imagining…)
Mixins: LeafProps.
- verbs?: readonly string[] = workingVerbs
- label, detail?: ReactNode
- interval?: number = 2800
- shuffle, shimmer?: boolean = true
- showElapsed?: boolean = false
- startedAt?: Date | number
- loader?: ReactNode | false
- size?: "s" | "m" | "l" = m
- aria-label?: string

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
