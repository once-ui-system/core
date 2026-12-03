# MediaAudioPlayer (from `@once-ui-system/core/media`)
Audio player with play/pause, seek bar and time; reports playback position
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- src: string
- autoplay, loop?: boolean = false
- label?: string = Audio player
- onTimeUpdate?: (currentTime: number) => void
- onPlayingChange?: (playing: boolean) => void

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
