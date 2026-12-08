# MediaLibrary (from `@once-ui-system/core/media`)
Media library on any storage via an adapter: folder tree, searchable grid, drop to upload, select, move, delete
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- adapter: MediaLibraryAdapter
- accept?: MediaKind[]
- selectionMode?: "none" | "single" | "multiple" = multiple
- selectedIds?: string[]
- defaultSelectedIds?: string[] = []
- onSelectionChange?: (ids: string[], assets: MediaAsset[]) => void
- onOpen?: (asset: MediaAsset) => void
- openOnClick, readOnly?: boolean = false
- defaultFolderId?: string | null = null
- onFolderChange?: (folderId: string | null) => void
- columns?: 2 | 3 | 4 | 5 | 6 = 4
- refreshKey?: string | number
- labels?: Partial<MediaLibraryLabels>
- emptyVisual?: React.ReactNode
- pasteToUpload?: boolean = true

## Types

```ts
type MediaAsset = { id: string; name: string; src: string; url?: string; kind: MediaKind; folderId?: string | null; poster?: string; size?: number; width?: number; height?: number; createdAt?: string }
type MediaFolder = { id: string; name: string; parentId: string | null }
type MediaKind = "audio" | "video" | "image" | "file"
type MediaLibraryAdapter = { list: (query: MediaListQuery) => Promise<MediaListPage>; listFolders?: () => Promise<MediaFolder[]>; upload?: (file: File, context: MediaUploadContext) => Promise<MediaAsset>; remove?: (ids: string[]) => Promise<void>; move?: (ids: string[], folderId: string | null) => Promise<void>; rename?: (id: string, name: string) => Promise<void>; createFolder?: (name: string, parentId: string | null) => Promise<MediaFolder>; renameFolder?: (id: string, name: string) => Promise<void>; removeFolder?: (id: string) => Promise<void> }
type MediaLibraryLabels = { allMedia: string; folders: string; newFolder: string; search: string; upload: string; dropToUpload: string; uploading: string; emptyTitle: string; emptyDescription: string; noResultsTitle: string; noResultsDescription: string; loadFailed: string; retry: string; actions: string; rename: string; moveTo: string; topLevel: string; delete: string; cancel: string; save: string; create: string; name: string; folderName: string; renameFolder: string; deleteFolder: string; deleteFolderDescription: (name: string) => string; deleteTitle: (count: number) => string; deleteDescription: (count: number) => string; selected: (count: number) => string; clearSelection: string; select: (name: string) => string; uploadFailed: (name: string) => string; notAccepted: (name: string) => string; actionFailed: string }
type MediaListPage = { items: MediaAsset[]; nextCursor?: string | null }
type MediaListQuery = { folderId: string | null; search?: string; kinds?: MediaKind[]; cursor?: string }
type MediaUploadContext = { folderId: string | null; onProgress: (fraction: number) => void; signal: AbortSignal }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
