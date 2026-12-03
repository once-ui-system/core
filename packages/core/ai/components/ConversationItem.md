# ConversationItem
Inbox row: avatar, name, last message, time and unread count; a link with href, a button with onClick
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- name: ReactNode
- preview?: ReactNode
- time?: ChatTime
- avatarProps?: AvatarProps
- unread?: number | boolean
- unreadLabel?: (count: number | true) => string = defaultUnreadLabel
- selected, typing?: boolean = false
- typingLabel?: ReactNode = typing…
- href?: string
- onClick?: (event: React.MouseEvent<HTMLElement>) => void

## Types

```ts
type AvatarProps = Avatar props
type AwaitedReactNode = ReactNode
type ChatTime = ReactNode | Date
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
