# PeerCursors
Collaborators' pointers from any realtime source; usePeerPointer sends yours
Mixins: LeafProps.
- peers: PeerCursorData[]
- units?: "fraction" | "px" = fraction
- project?: (x: number, y: number) => { x: number; y: number }
- scale?: number
- smooth?: boolean = true

## Types

```ts
type PeerCursorData = { id: string; name: string; x: number; y: number; scheme?: PeerCursorScheme; message?: string; avatar?: string; idle?: boolean }
// type PeerCursorScheme is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
