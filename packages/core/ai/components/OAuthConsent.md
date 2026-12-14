# OAuthConsent (from `@once-ui-system/blocks`)
MCP / OAuth consent screen: logos, place cards, permissions, Approve
- client, product: ConsentAvatar
- clientName, productName?: string
- title, approveLabel, denyLabel: string
- subtitle, children, backdrop?: ReactNode
- permissions?: ConsentPermissions
- choices?: ConsentChoiceListProps
- notes?: string[]
- error?: { title?: string; description: string } | null
- pending?: "approve" | "deny" | null = null
- approveDisabled?: boolean
- onApprove, onDeny: () => void

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type ConsentAvatar = { src: string; unoptimized?: boolean | undefined; } | { value: string; }
type ConsentChoiceListProps = ConsentChoiceList props
type ConsentPermission = { text: string; icon?: IconName }
type ConsentPermissions = { title: string; items: ConsentPermission[]; note?: ReactNode }
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```
