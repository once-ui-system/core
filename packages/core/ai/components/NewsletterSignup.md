# NewsletterSignup (from `@once-ui-system/blocks`)
Landing newsletter card: email field and Subscribe, with a bot trap
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- onSubscribe?: (email: string) => void | Promise<void>
- action?: string | ((formData: FormData) => void | Promise<void>)
- pending, done?: boolean
- error?: React.ReactNode
- honeypot?: boolean | string = true
- variant?: "card" | "plain" = card
- labels?: Partial<NewsletterLabels>

## Types

```ts
type NewsletterLabels = { consent: string; title: string; description: string; email: string; subscribe: string; thanks: string; failed: string; setting: string; unavailable: string }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
