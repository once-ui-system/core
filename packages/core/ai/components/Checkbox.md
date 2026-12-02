# Checkbox
Checkbox with label and description, including an indeterminate state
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
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
