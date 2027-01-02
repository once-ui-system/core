# AppPageHeader (from `@once-ui-system/blocks`)
Page title, info card, tabs and actions in AppShell's top bar
- title, value, titleClassName?: string
- info, subtitle, tag, actions?: ReactNode
- back?: { href: string; label: string }
- tabs?: readonly AppPageTab[]
- onTabSelect?: (tab: AppPageTab, event: MouseEvent<HTMLElement>) => void
- pending, compactActions?: boolean
- maxWidth?: "s" | "m" | "l" | "xl" | "none"
- titleVariant?: TextVariant

## Types

```ts
type AppPageTab = { href: string; label: string; badge?: ReactNode }
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
```
