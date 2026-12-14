# PullToRefresh
Pull a phone screen down from the top to reload its data; spinner holds until onRefresh settles
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- onRefresh: () => unknown
- threshold?: number = 64
- disabled?: boolean = false
- refreshingLabel?: string = Refreshing
- children?: ReactNode

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
