# Toast
One notification message with variant, icon, action and close; shown through useToast
Avoid: Rendering it directly — call addToast from useToast
- className?: string
- tone: Tone
- showIcon, announce?: boolean = true
- onClose?: () => void
- action?: React.ReactNode
- children: React.ReactNode
- duration?: number = 6000

## Types

```ts
// type Tone is one of these strings: neutral brand accent info danger warning success
```

## Gotchas

- useToast()'s addToast and removeToast keep one identity for the provider's lifetime: list addToast in an effect's dependencies like any stable callback; never hold it in a ref or leave it out of the deps. addToast returns the toast's id for removeToast(id); duration is in milliseconds (default 6000, Infinity until closed).
