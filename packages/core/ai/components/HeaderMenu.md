# HeaderMenu
Landing header's phone menu: hamburger becomes X in place, panel under the header
- children, footer?: ReactNode
- open?: boolean
- defaultOpen?: boolean = false
- onOpenChange?: (open: boolean) => void
- below?: "xs" | "s" | "m" | "l" | false = m
- label?: string = Menu
- background?: React.ComponentProps<typeof Column>["background"] = page
- className?: string
- style?: React.CSSProperties
