# ChatMessageList
Scrolling log of ChatMessages that stays pinned to the newest message; onReachStart loads history
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- stickToBottom?: boolean = true
- onReachStart?: () => void
- aria-label, contentMaxWidth?: string
- stack?: boolean = false
- stackWithin?: number = 5
- jumpToLatest?: boolean
- jumpLabel?: string = Jump to latest

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
