# OTPInput
One box per digit for a verification code, with paste and a completion callback
Mixins: LeafProps.
- length?: number = 4
- value, defaultValue?: string
- onValueChange?: (code: string, details?: ChangeDetails) => void
- onComplete?: (code: string) => void
- error, disabled, autoFocus?: boolean = false
- errorMessage?: React.ReactNode
- labels?: OTPInputLabels

## Types

```ts
type ChangeDetails = { source: ChangeSource; event?: Event; cancel: () => void; canceled: boolean }
type ChangeSource = "pointer" | "keyboard" | "agent" | "programmatic"
type OTPInputLabels = { group?: string; digit?: (position: number, length: number) => string }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
