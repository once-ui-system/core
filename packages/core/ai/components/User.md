# User
Avatar with name, subline and optional tag, an identity row; with dropdown it opens an account menu (2.x UserMenu)
- name, tag, className?: string
- children, subline, dropdown?: React.ReactNode
- tagProps?: TagProps
- loading?: boolean
- avatarProps?: AvatarProps
- selected?: boolean = false
- onSelect?: (value: string) => void
- placement?: Placement
- minWidth?: DropdownProps["minWidth"]
- maxWidth?: DropdownProps["maxWidth"]
- minHeight?: DropdownProps["minHeight"]
- style?: React.CSSProperties

## Types

```ts
type AvatarProps = Avatar props
type DropdownProps = Dropdown props
type Placement = "top" | "right" | "bottom" | "left" | `${"top" | "right" | "bottom" | "left"}-${"end" | "start"}`
type TagProps = Tag props
```
