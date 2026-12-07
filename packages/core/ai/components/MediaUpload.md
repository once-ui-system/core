# MediaUpload (from `@once-ui-system/core/media`)
Drag-and-drop image upload with preview, compression and resizing (needs compressorjs)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- onFileUpload?: (file: File) => Promise<void>
- compress, pasteToUpload?: boolean = true
- aspectRatio?: string = 16 / 9
- className?: string
- style?: React.CSSProperties
- defaultPreviewImage?: string | null = null
- emptyState?: React.ReactNode = Drag and drop or click to browse
- quality?: number = 0.8
- sizes?: string | number
- children?: React.ReactNode
- convertTypes?: string[] = ["image/png", "image/webp", "image/jpg"]
- resizeMaxWidth, resizeMaxHeight?: number = 1920
- resizeWidth, resizeHeight?: number = 1200
- loading?: boolean = false
- accept?: string = image/*

## Types

```ts
type Drag = { kind: "create"; dayIndex: number; anchor: number; current: number; } | { kind: "move" | "resize"; event: E; startX: number; startY: number; grab: number; duration: number; dayIndex: number; top: number; bottom: number; moved: boolean; }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
