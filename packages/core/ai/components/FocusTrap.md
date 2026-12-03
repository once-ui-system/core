# FocusTrap
Keeps Tab focus inside a region while active, with Escape handling and focus restore on close
- children: ReactNode
- active: boolean
- onEscape?: () => void
- containerRef?: RefObject<HTMLDivElement | null>
- className?: string
- style?: React.CSSProperties
- initialFocusRef, returnFocusRef?: RefObject<HTMLElement | null>
- restoreFocus, autoFocus?: boolean = true
