# Scrubber (from `@once-ui-system/core/media`)
Seek bar with a playhead; with tracks, an editor timeline of movable, trimmable blocks
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- duration, value: number
- onValueChange: (time: number) => void
- tracks?: ScrubberTrack[] = []
- selected?: string | null = null
- onSelectedChange?: (blockId: string | null) => void
- onBlockChange?: (trackId: string, blockId: string, next: { start: number; end: number }) => void
- onGestureStart?: () => void
- onBlockContextMenu?: (event: React.MouseEvent, trackId: string, blockId: string) => void
- showTime?: boolean = true
- formatTime?: (time: number) => string = defaultFormatTime
- step, zoom?: number
- ruler?: boolean = false
- labelWidth?: string = 8rem
- markers?: ScrubberMarker[] = []
- snap?: boolean | number = false
- defaultZoom?: number = 1
- onZoomChange?: (zoom: number) => void
- maxZoom?: number = 40
- range?: ScrubberRange | null = null
- onRangeChange?: (range: ScrubberRange | null) => void
- renderPreview?: (time: number) => React.ReactNode

## Types

```ts
type ScrubberBlock = { id: string; start: number; end: number; label?: React.ReactNode; meta?: React.ReactNode; tone?: Tone; locked?: boolean; variant?: "solid" | "gap"; badge?: React.ReactNode; content?: React.ReactNode; highlight?: boolean; description?: string }
type ScrubberMarker = { id: string; time: number; label?: string; tone?: Tone }
type ScrubberRange = { start: number; end: number }
type ScrubberTrack = { id: string; blocks: ScrubberBlock[]; height?: SpacingToken; tone?: Tone; movable?: boolean; resizable?: boolean; onAdd?: (time: number) => void; label?: React.ReactNode; controls?: React.ReactNode }
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
