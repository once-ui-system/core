# NewsletterOptIn (from `@once-ui-system/blocks`)
Unticked newsletter consent checkbox for a sign-up form
Extends Checkbox.
Mixins: LeafProps.
- size?: TShirtSizes
- errorMessage?: ReactNode
- error, disabled, auto?: boolean
- id?: string = newsletter-opt-in
- description, label?: React.ReactNode
- iconButtonProps?: IconButtonProps
- checked: boolean
- onCheckedChange: (checked: boolean) => void
- labels?: Partial<NewsletterLabels>

## Checkbox
Mixins: LeafProps.
- size?: TShirtSizes
- error, disabled, auto, checked?: boolean
- errorMessage?: ReactNode
- label, description?: React.ReactNode
- id?: string
- iconButtonProps?: IconButtonProps
- defaultChecked, indeterminate?: boolean = false
- onCheckedChange?: (checked: boolean, details?: ChangeDetails) => void
- hoverable?: boolean = true

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type IconButtonProps = IconButton props
type NewsletterLabels = { consent: string; title: string; description: string; email: string; subscribe: string; thanks: string; failed: string; setting: string; unavailable: string }
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
