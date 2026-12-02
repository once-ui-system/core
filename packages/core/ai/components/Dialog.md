# Dialog
Modal dialog with title, description, footer and focus handling; variant="sheet" is a bottom sheet (2.x Modal)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- open: boolean
- onClose: () => void
- title: ReactNode | string
- description, children, footer, backdrop?: ReactNode
- variant?: "center" | "sheet" = center
- base, stack?: boolean
- flush?: boolean = false
- showClose, closeOnClickaway?: boolean = true
- closeLabel?: string = Close
- onHeightChange?: (height: number) => void
- minHeight?: number

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
