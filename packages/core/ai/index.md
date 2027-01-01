# Every component

Use what ships before writing your own. Each has a slice at `ai/components/<Name>.md`; read the ones you need in one step. Every bundle already has Column, Row, Grid, Heading, Text, Button, IconButton, Icon, Input, Tag, Avatar, Dialog, Skeleton, VisuallyHidden, Logo, Feedback and ThemeSwitcher. Imports are from `@once-ui-system/core`, except: `(/data)` is `@once-ui-system/core/data` (likewise every `/path`), and `(fx)` and `(blocks)` are the packages `@once-ui-system/fx` and `@once-ui-system/blocks`.

- **Layout**: AppPageActions (blocks), AppPageHeader (blocks), AppShell (blocks), Card, Column, FillScreen, Flex, Grid, InfiniteScroll, Row, Scroller, SplitView
- **Text**: BlockQuote, Heading, Icon, InlineCode, Kbd, Tag, Text
- **Actions**: Button, ConfirmButton, IconButton, InsideControl, SortableHandle, ToggleButton
- **Forms and inputs**: Checkbox, ColorButton, ColorInput, ColorPicker, Combobox, ConsentChoiceList (blocks), DateInput, DatePicker, EmojiPicker (/emoji), Field, Fieldset, Form, FormErrorSummary, Input, MediaUpload (/media), NewsletterOptIn (blocks), NewsletterSignup (blocks), NumberInput, OTPInput, RadioButton, RadioGroup, RichTextEditor (/richtext), SegmentedControl, Select, Slider, SubmitButton, Switch, TagInput, Textarea
- **Overlays and menus**: Dialog, Drawer, Dropdown, HoverCard, Option, StyleOverlay (blocks), Submenu, Tooltip
- **Navigation**: Banner (blocks), Breadcrumbs, FileTree, HeaderMenu, HeadingLink, HeadingNav, HelpMenu (blocks), Kbar, MegaMenu, Nav, NavGroup, NavIcon, NavItem, NavSection, NotificationBell, PageTabs, Pagination, ReadingProgress, ScrollToTop (blocks), Sidebar, SmartLink, Tab, TabBar, TabList, TabPanel, Tabs, ThemeSwitcher, WorkspaceSwitcher
- **Loading, empty and alerts**: AppSplash (blocks), EmptyState, Feedback, LogoLoader, LogoSpinner, MascotLoader, NotificationPanel, NotificationRow, PullToRefresh, Skeleton, Spinner, Toast
- **Lists and disclosure**: Accordion, AccordionGroup, List, ListItem, QuoteShare, Timeline
- **Images, media and brand marks**: Avatar, Book (blocks), Carousel, CompareImage (/media), Logo, Media, MediaAudioPlayer (/media), MediaLibrary (/media), MediaPicker (/media), MediaVideoPlayer (/media), OgCard, PhotoViewer, Scrubber (/media)
- **People**: AvatarGroup, User
- **Charts and data**: AlarmList, AlarmMark, Annunciator, BarChart (/data), BreakdownList (/data), ChartHeader (/data), ChartStatus (/data), ChartSummary (/data), DataTooltip (/data), DivergingBars (/data), Heatmap (/data), Legend (/data), LinearGauge (/data), LinearGradient (/data), LineBarChart (/data), LineChart (/data), PieChart (/data), ProgressBar, RadialGauge (/data), RadialGradient (/data), Schematic, Sortable, SortableItem, Sparkline (/data), StatTile, StatusIndicator, Swatch (/data), Table, Treemap (/data)
- **Chat and assistants**: ActionCard, ChatComposer, ChatMessage, ChatMessageList, ChatScreen, ConversationItem, Mascot, MascotPanel (blocks), TypingIndicator, VoiceVisualizer, WorkingIndicator, WorkspacePanel
- **Maps** (from `/map`): Map, MapArea, MapCircle, MapMarker, MapMarkers, MapPin, MapPopup, MapRoute
- **Dates** (from `/calendar`): Calendar
- **Settings**: AccountSettings (blocks), AppAppearance (blocks), NewsletterSetting (blocks), OrganizationSettings (blocks), SecuritySettings (blocks), Setting, SettingsDialog (blocks), SettingsLayout (blocks), SoundSettings (/sounds), StylePanel (blocks)
- **Theme**: StyleScope, ThemeInit
- **Providers**: AdapterProvider, DataThemeProvider, IconProvider, LabelsProvider, LayoutProvider (/next), Meta, NextAdapterProvider (/next), OgRoutesProvider, Schema, SoundProvider (/sounds), StateArtProvider, ThemeProvider, ToastProvider
- **Docs and MDX**: CodeBlock (/code), Markdown (/mdx), MdxBlockQuote (/mdx), MdxCodeBlock (/mdx), MdxHeading (/mdx), MdxHeadingAnchor (/mdx), MdxHr (/mdx), MdxImage (/mdx), MdxInlineCode (/mdx), MdxLink (/mdx), MdxList (/mdx), MdxListItem (/mdx), MdxParagraph (/mdx), MdxTable (/mdx), StreamingMarkdown (/mdx)
- **Landing page sections** (from `blocks`): AboutSection, ClosingCta, ComparisonSection, ContactSection, CountingStats, CtaSection, FamilyFooter, FaqSection, FeaturesSection, GallerySection, HeroSection, LandingEffectSlot, LandingPage, LogoCloud, LogosSection, MomentBand, PricingSection, Sections, StageHeader, StatsSection, TeamSection, TestimonialsSection
- **Effects and motion**: Animation, CelebrationFx (fx), CountdownFx (fx), CountFx (fx), Fade, FlipFx (fx), GlitchFx (fx), GradientFx (fx), HoloFx (fx), LetterFx (fx), LiquidGlass, RevealFx (fx), ShineFx (fx), TiltFx (fx), TypeFx (fx)
- **Decoration**: Arrow, Background, BlobFx (fx), Effect (fx), Line, Mask, MatrixFx (fx), ParticleFx (fx), WeatherFx (fx)
- **Canvas** (from `/canvas`): Canvas, CanvasAnchor, CanvasGraph, CanvasItem, CanvasOverlay, CanvasPorts, SelectionBox, SnapGuides, TransformHandles
- **3D scenes** (from `/scene`): MapModel, Scene, SceneGroup, SceneLabel, SceneMesh, SceneModel
- **Collaboration**: PeerCursor, PeerCursors, Reaction, Reactions
- **Other**: AddonList (blocks), AuthFlow (blocks), BalanceCard (blocks), BillingLabelsProvider (blocks), BillingOverview (blocks), BillingProvider (blocks), CheckoutDialog (blocks), ConsentLogos (blocks), CreditsCard (blocks), FocusTrap, InvoiceList (blocks), OAuthConsent (blocks), OAuthConsentNotice (blocks), PayoutAccountCard (blocks), PayoutList (blocks), PlanPicker (blocks), ScrollLock, SkipLink, UpgradeNotice (blocks), VisuallyHidden
