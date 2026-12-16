# ConsentChoiceList (from `@once-ui-system/blocks`)
Checkbox cards picking the places an OAuth grant covers
- items: ConsentChoice[]
- selected: string[]
- onSelectedChange: (ids: string[]) => void
- multiple?: boolean = true
- title, selectAllLabel?: string
- disabled?: boolean = false

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type ConsentAvatar = { src: string; unoptimized?: boolean | undefined; } | { value: string; }
type ConsentChoice = { id: string; name: string; description?: ReactNode; avatar?: ConsentAvatar; icon?: IconName; disabled?: boolean }
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```
