# CheckoutDialog (from `@once-ui-system/blocks`)
The frame around an embedded payment form: what is bought, loading, error and paid states
- open: boolean
- onClose: () => void
- title, summary, error, completeMessage, children?: ReactNode
- status: CheckoutDialogStatus
- onRetry?: () => void

## Types

```ts
type CheckoutDialogStatus = "error" | "loading" | "ready" | "complete"
```
