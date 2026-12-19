# StateArtProvider
Sets what each EmptyState kind shows, e.g. the app mascot (mascotStateArt)
- art: StateArt | null
- children: ReactNode

## Types

```ts
type StateArt = (kind: StateKind, size: StateArtSize) => ReactNode
type StateArtSize = "s" | "l" | "m"
type StateKind = "error" | "empty" | "notFound" | "offline" | "denied"
```
