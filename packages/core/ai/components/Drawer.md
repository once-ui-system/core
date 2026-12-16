# Drawer
Modal sheet that slides in from any edge, with focus trap and scroll lock: mobile nav, filters, side panels
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- open: boolean
- onClose: () => void
- side?: "left" | "right" | "top" | "bottom" = right
- size?: "s" | "m" | "l" | "full" = m
- title, description, footer, children?: ReactNode
- showClose, closeOnClickaway?: boolean = true
- closeLabel?: string = Close
- flush?: boolean = false
- swipeToClose, handle?: boolean
- initialFocusRef, returnFocusRef?: RefObject<HTMLElement | null>

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
