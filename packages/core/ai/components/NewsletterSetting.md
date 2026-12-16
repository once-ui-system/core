# NewsletterSetting (from `@once-ui-system/blocks`)
Account settings newsletter row: Setting with a Switch
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- on: boolean | undefined
- onChange: (on: boolean) => void
- loading, unavailable?: boolean
- labels?: Partial<NewsletterLabels>

## Types

```ts
type NewsletterLabels = { consent: string; title: string; description: string; email: string; subscribe: string; thanks: string; failed: string; setting: string; unavailable: string }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
