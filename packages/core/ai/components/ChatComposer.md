# ChatComposer
Chat input bar: growing field, Enter to send, optional attach button with file chips, send button
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- onSend: (message: ChatComposerMessage) => void | Promise<void>
- value, aria-label, id?: string
- defaultValue?: string = ""
- onValueChange?: (value: string) => void
- placeholder?: string = Write a message
- attach?: boolean | { accept?: string; multiple?: boolean } = false
- sendOnEnter?: boolean = true
- loading, disabled?: boolean = false
- sendLabel?: string = Send
- attachLabel?: string = Attach files
- removeLabel?: (fileName: string) => string = (fileName) => `Remove ${fileName}`
- prefix, actions, toolbar, hint?: ReactNode
- sendIcon?: IconName = send
- maxLength?: number

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type ChatComposerMessage = { text: string; files: File[] }
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
