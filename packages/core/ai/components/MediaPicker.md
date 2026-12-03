# MediaPicker (from `@once-ui-system/core/media`)
Choose-an-image dialog: MediaLibrary in a Dialog that returns the picked assets
- open: boolean
- onClose: () => void
- onPick: (assets: MediaAsset[]) => void
- adapter: MediaLibraryAdapter
- multiple, readOnly?: boolean = false
- accept?: MediaKind[]
- defaultFolderId?: string | null = null
- columns?: 2 | 3 | 4 | 5 | 6 = 4
- height?: number | CSSUnit = 32rem
- labels?: Partial<MediaPickerLabels>
- libraryLabels?: Partial<MediaLibraryLabels>
- stack?: boolean

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type MediaAsset = { id: string; name: string; src: string; url?: string; kind: MediaKind; folderId?: string | null; poster?: string; size?: number; width?: number; height?: number; createdAt?: string }
type MediaFolder = { id: string; name: string; parentId: string | null }
type MediaKind = "audio" | "video" | "image" | "file"
type MediaLibraryAdapter = { list: (query: MediaListQuery) => Promise<MediaListPage>; listFolders?: () => Promise<MediaFolder[]>; upload?: (file: File, context: MediaUploadContext) => Promise<MediaAsset>; remove?: (ids: string[]) => Promise<void>; move?: (ids: string[], folderId: string | null) => Promise<void>; rename?: (id: string, name: string) => Promise<void>; createFolder?: (name: string, parentId: string | null) => Promise<MediaFolder>; renameFolder?: (id: string, name: string) => Promise<void>; removeFolder?: (id: string) => Promise<void> }
type MediaLibraryLabels = { allMedia: string; folders: string; newFolder: string; search: string; upload: string; dropToUpload: string; uploading: string; emptyTitle: string; emptyDescription: string; noResultsTitle: string; noResultsDescription: string; loadFailed: string; retry: string; actions: string; rename: string; moveTo: string; topLevel: string; delete: string; cancel: string; save: string; create: string; name: string; folderName: string; renameFolder: string; deleteFolder: string; deleteFolderDescription: (name: string) => string; deleteTitle: (count: number) => string; deleteDescription: (count: number) => string; selected: (count: number) => string; clearSelection: string; select: (name: string) => string; uploadFailed: (name: string) => string; notAccepted: (name: string) => string; actionFailed: string }
type MediaListPage = { items: MediaAsset[]; nextCursor?: string | null }
type MediaListQuery = { folderId: string | null; search?: string; kinds?: MediaKind[]; cursor?: string }
type MediaPickerLabels = { title: string; cancel: string; choose: string; chooseCount: (count: number) => string; hint: string }
type MediaUploadContext = { folderId: string | null; onProgress: (fraction: number) => void; signal: AbortSignal }
```
