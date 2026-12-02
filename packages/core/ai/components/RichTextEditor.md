# RichTextEditor (from `@once-ui-system/core/richtext`)
Formatted text field (bold, headings, lists, links) with an HTML value
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- id, value, defaultValue, placeholder, minHeight, maxHeight, aria-label, aria-labelledby, aria-describedby?: string
- onValueChange?: (html: string) => void
- label?: ReactNode
- tools?: RichTextTool[] | false
- disabled, readOnly, autoFocus?: boolean
- labels?: Partial<RichTextEditorLabels>
- aria-invalid, aria-required?: boolean | "true" | "false"

## Types

```ts
type RichTextEditorLabels = { toolbar: string; bold: string; italic: string; underline: string; strike: string; code: string; heading: string; bulletList: string; orderedList: string; link: string; unlink: string; undo: string; redo: string; linkUrl: string; apply: string }
// type RichTextTool is one of these strings: code link heading redo undo bold italic underline strike bulletList orderedList
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
