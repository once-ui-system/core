# BlockQuote
Semantic <blockquote> with optional preline, subline and author link — testimonials and pull quotes
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Sizing it above the section titles (display-strong-xs/s) around it
- children: React.ReactNode
- preline, subline?: React.ReactNode
- separator?: "top" | "bottom" | "both" | "none" = both
- author?: { name?: React.ReactNode; avatar?: string; }
- link?: { href: string; label: string }
- style?: React.CSSProperties
- className?: string
- align?: "center" | "left" | "right" = center

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
