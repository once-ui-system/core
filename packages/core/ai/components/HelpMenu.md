# HelpMenu (from `@once-ui-system/blocks`)
One Help button for an app header: Send feedback, What's new (unread dot), Docs
- onFeedback, onChangelog?: () => void
- unread?: boolean = false
- docs?: string
- children?: ReactNode
- labels?: Partial<HelpMenuLabels>
- size?: "s" | "m" = m
- placement?: Placement = bottom-end

## Types

```ts
type HelpMenuLabels = { help: string; feedback: string; changelog: string; docs: string }
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
```
