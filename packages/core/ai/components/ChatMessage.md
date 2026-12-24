# ChatMessage
One chat message: bubble, author, time and delivery status; from="self" sits right, grouped hides the name
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- children, name, attachments, footer, actions?: ReactNode
- from?: "self" | "other" = other
- avatarProps?: AvatarProps
- time?: ChatTime
- timeFormat?: ChatTimeFormat = clock
- status?: ChatMessageStatus
- statusLabels?: Partial<Record<ChatMessageStatus, string>>
- onRetry?: () => void
- retryLabel?: string = Retry
- grouped?: boolean = false
- stack?: "start" | "middle" | "end"
- variant?: "bubble" | "plain" | "answer" = bubble
- reactions?: ChatMessageReactions
- actionsPlacement?: "side" | "below" = side

## Types

```ts
type AvatarProps = Avatar props
type AwaitedReactNode = ReactNode
type ChatMessageReactions = { counts: Record<string, number>; value?: string[]; onReact: (emoji: string, on: boolean) => void; options?: string[]; label?: string }
type ChatMessageStatus = "sending" | "sent" | "delivered" | "read" | "failed"
type ChatTime = ReactNode | Date
type ChatTimeFormat = "relative" | "clock"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
