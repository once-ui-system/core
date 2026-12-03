# RadioGroup
One choice from a set of radios as one form field, with arrow keys, from options or RadioButtons
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- size?: TShirtSizes
- error?: boolean
- errorMessage, label, description, children?: ReactNode
- options?: RadioGroupOption[]
- value, defaultValue, name?: string
- onValueChange?: (value: string, details?: ChangeDetails) => void
- disabled?: boolean = false
- orientation?: "horizontal" | "vertical" = vertical

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type IconButtonProps = IconButton props
type RadioGroupOption = { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean; iconButtonProps?: IconButtonProps }
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
