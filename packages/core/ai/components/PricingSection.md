# PricingSection (from `@once-ui-system/blocks`)
Site section: plans side by side, one highlighted
- layout, width, backdrop, spacing, align, eyebrow, title, description?: string
- resolveHref?: (href: string) => string
- items?: { name?: string; price?: string; period?: string; description?: string; features?: string; ctaLabel?: string; ctaHref?: string; badge?: string; highlighted?: boolean; }[]
