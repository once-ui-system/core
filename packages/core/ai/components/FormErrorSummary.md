# FormErrorSummary
Every form error in one alert after a failed submit, each linking to and focusing its field
Extends Feedback.
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- errors: FormErrorItem[] | Record<string, ReactNode>
- title?: string
- autoFocus?: boolean = true
- span?: number

## Feedback
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- tone?: Tone = info
- showIcon?: boolean = true
- icon?: IconName
- title, description, className?: string
- showCloseButton?: boolean = false
- onClose?: () => void
- style?: React.CSSProperties
- children?: ReactNode

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type FormErrorItem = { id?: string; message: ReactNode }
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
