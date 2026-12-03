# PhotoViewer
Full-screen viewer for photo sets: swipe, zoom, deep links
- items: PhotoViewerItem[]
- index?: number
- defaultIndex?: number = 0
- onIndexChange?: (index: number) => void
- onClose: (index: number) => void
- getOrigin?: (index: number) => HTMLElement | null
- scrollToOrigin?: boolean = false
- deepLink?: string
- unoptimized?: boolean
- labels?: PhotoViewerLabels

## Types

```ts
type PhotoViewerItem = { src: string; alt: string; title?: string; caption?: string; width?: number; height?: number }
type PhotoViewerLabels = { dialog?: string; close?: string; previous?: string; next?: string; counter?: (current: number, total: number) => string; error?: string; retry?: string }
```
