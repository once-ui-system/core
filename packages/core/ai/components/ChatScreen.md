# ChatScreen
A whole chat filling its pane: list opens at the newest, composer pinned, centred column, side panel a sheet on phones
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- children, composer, header, footnote, empty, aside, asideTitle?: ReactNode
- contentMaxWidth?: string = 48rem
- listProps?: Omit<ChatMessageListProps, "children">
- asideWidth?: React.ComponentProps<typeof Column>["width"] = 20rem
- asideCollapseBelow?: BreakpointKey = m
- asideOpen?: boolean
- onAsideOpenChange?: (open: boolean) => void
- asideCloseLabel?: string

## Types

```ts
type BreakpointKey = "s" | "xl" | "l" | "m" | "xs"
type ChatMessageListProps = ChatMessageList props
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
