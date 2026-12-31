# LabelsProvider
All components' words in one language: core/locales/{hu,de,fr,es,ar}
- labels: LocaleLabels
- children?: ReactNode

## Types

```ts
type Alarm = { id: string; label: string; priority: AlarmPriority; active: boolean; acknowledged: boolean; tag?: string; since?: Date | string | number; detail?: string; shelved?: boolean }
type AlarmLabels = { priority: Record<AlarmPriority, string>; state: Record<AlarmState, string>; acknowledge: string; acknowledgeAll: string; announce: (alarm: Alarm, priority: string) => string; empty: string; counts: (active: number, unacknowledged: number) => string }
type AlarmPriority = "medium" | "critical" | "high" | "low"
type AlarmState = "normal" | "shelved" | "unacknowledged" | "acknowledged" | "returned"
type AnnunciatorLabels = { acknowledge?: string; acknowledgeAll?: string; announce?: (alarm: Alarm, priority: string) => string; empty?: string; counts?: (active: number, unacknowledged: number) => string; priority?: Partial<AlarmLabels["priority"]>; state?: Partial<AlarmLabels["state"]> }
type CalendarLabels = { today: string; previous: string; next: string; month: string; week: string; day: string; allDay: string; more: (count: number) => string; view: string }
type CanvasLabels = { canvas: string; zoomIn: string; zoomOut: string; resetZoom: string; fit: string }
// type ColorInputLabels: optional strings remove adjustOpacity opacity
// type ColorPickerLabels: optional strings area hue alpha eyeDropper format red green blue swatches brand accent neutral
// type ComboboxLabels: optional strings loading
type ConfirmButtonLabels = { confirm: string; armed: string; holding: string }
type DatePickerLabels = { previousMonth?: string; nextMonth?: string; month?: (month: string) => string; year?: (year: number) => string; backToCalendar?: string; apply?: string; hours?: string; minutes?: string; am?: string; pm?: string; presets?: string; presetRanges?: DateRangePresetLabels }
// type DateRangePresetLabels: optional strings today last7Days last30Days thisMonth lastMonth
type InfiniteScrollLabels = { loading: string; failed: string; retry: string }
// type KbarLabels: optional strings dialog results noResults navigate goTo all tabs preview
type LocaleLabels = { alarms?: AnnunciatorLabels; calendar?: Partial<CalendarLabels>; canvas?: Partial<CanvasLabels>; colorInput?: ColorInputLabels; colorPicker?: ColorPickerLabels; combobox?: ComboboxLabels; confirmButton?: Partial<ConfirmButtonLabels>; datePicker?: DatePickerLabels; infiniteScroll?: Partial<InfiniteScrollLabels>; kbar?: KbarLabels; map?: { map?: string; zoomIn?: string; zoomOut?: string; unavailable?: string }; mediaLibrary?: Partial<MediaLibraryLabels>; mediaPicker?: Partial<MediaPickerLabels>; otpInput?: OTPInputLabels; pagination?: Partial<PaginationLabels>; photoViewer?: PhotoViewerLabels; quoteShare?: QuoteShareLabels; richTextEditor?: Partial<RichTextEditorLabels>; rowActions?: Partial<RowActionLabels>; scene?: { scene?: string; unavailable?: string }; schematic?: Partial<SchematicLabels>; scroller?: ScrollerLabels; select?: SelectLabels; sidebar?: { resize?: string; menu?: string }; sidebarTrigger?: { collapse?: string; expand?: string; menu?: string }; sortable?: Partial<SortableLabels>; soundSettings?: Partial<SoundSettingsLabels>; table?: Partial<TableLabels>; tagInput?: TagInputLabels; themeSwitcher?: ThemeSwitcherLabels; transformHandles?: Partial<TransformHandlesLabels>; workspacePanel?: Partial<WorkspacePanelLabels>; workspaceSwitcher?: WorkspaceSwitcherLabels }
type MediaLibraryLabels = { allMedia: string; folders: string; newFolder: string; search: string; upload: string; dropToUpload: string; uploading: string; emptyTitle: string; emptyDescription: string; noResultsTitle: string; noResultsDescription: string; loadFailed: string; retry: string; actions: string; rename: string; moveTo: string; topLevel: string; delete: string; cancel: string; save: string; create: string; name: string; folderName: string; renameFolder: string; deleteFolder: string; deleteFolderDescription: (name: string) => string; deleteTitle: (count: number) => string; deleteDescription: (count: number) => string; selected: (count: number) => string; clearSelection: string; select: (name: string) => string; uploadFailed: (name: string) => string; notAccepted: (name: string) => string; actionFailed: string }
type MediaPickerLabels = { title: string; cancel: string; choose: string; chooseCount: (count: number) => string; hint: string }
type OTPInputLabels = { group?: string; digit?: (position: number, length: number) => string }
type PaginationLabels = { previous: string; next: string; first: string; last: string; perPage: string }
type PhotoViewerLabels = { dialog?: string; close?: string; previous?: string; next?: string; counter?: (current: number, total: number) => string; error?: string; retry?: string }
// type QuoteShareLabels: optional strings toolbar copy share copied copyFailed hint
// type ResizeHandle is one of these strings: s n ne e se sw w nw
type RichTextEditorLabels = { toolbar: string; bold: string; italic: string; underline: string; strike: string; code: string; heading: string; bulletList: string; orderedList: string; link: string; unlink: string; undo: string; redo: string; linkUrl: string; apply: string }
type RowActionLabels = { menu: (row?: string) => string; rename: string; field: (row?: string) => string }
type SchematicLabels = { state: Record<SchematicState, string>; open: string; closed: string; stopped: string; flow: (from: string, to: string, link: SchematicLink) => string; flowsHeading: string }
type SchematicLink = { id?: string; from: string; to: string; via?: readonly [number, number][]; flow?: number; state?: SchematicState; label?: string }
type SchematicState = "warning" | "off" | "normal" | "alarm"
// type ScrollerLabels: optional strings previous next
// type SelectLabels: optional strings search clear
type SortableAnnouncement = { item: string; position: number; total: number; list?: string }
type SortableLabels = { instructions: string; handle: (item?: string) => string; lifted: (a: SortableAnnouncement) => string; moved: (a: SortableAnnouncement) => string; dropped: (a: SortableAnnouncement) => string; cancelled: (a: SortableAnnouncement) => string }
type SoundSettingsLabels = { sounds: string; volume: string }
type TableLabels = { selectAll: string; selectRow: string; pagination: string; search: string; actions: string; filterAll: string; columns: string; noResults: string; noResultsHint: string; clearFilters: string; results: (count: number) => string; edit: string; sortBy: string; sortNone: string; ascending: string; descending: string; previous: string; next: string; first: string; last: string; perPage: string }
type TagInputLabels = { remove?: (tag: string) => string; removed?: (tag: string) => string }
// type ThemeSwitcherLabels: optional strings system dark light
type TransformHandlesLabels = { resize: string; rotate: string; handles: Record<ResizeHandle, string> }
type WorkspacePanelLabels = { tabs: string; close: (title: string) => string; mode: string; preview: string; edit: string; expand: string; collapse: string; openEditor: string }
// type WorkspaceSwitcherLabels: optional strings title current search noMatch empty loading pick create
```

## Gotchas

- One <LabelsProvider labels={hu}> translates every component; packs: @once-ui-system/core/locales/{hu,de,fr,es,ar}. RTL: dir="rtl" on <html>.
