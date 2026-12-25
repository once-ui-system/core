# QuoteShare
Copy or share selected article text
- target: RefObject<HTMLElement | null> | string
- author, url, className?: string
- actions?: QuoteShareAction[] = []
- minLength?: number = 10
- maxLength?: number = 600
- style?: React.CSSProperties
- labels?: QuoteShareLabels

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type QuoteShareAction = { label: string; icon: IconName | ReactElement; href?: (quote: QuoteShareQuote) => string; onSelect?: (quote: QuoteShareQuote) => void }
// type QuoteShareLabels: optional strings toolbar copy share copied copyFailed hint
type QuoteShareQuote = { quote: string; text: string; url: string }
```
