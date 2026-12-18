/**
 * The runtime catalog: which Once UI components an agent may place at runtime
 * (through A2UI or json-render), and which of their props it may set.
 *
 * `scripts/generate-runtime-catalog.cjs` reads this file with
 * `ai/tooling/spec.json` and `ai/tooling/catalog.json` and writes
 * `src/modules/catalog/catalog.generated.ts`. Prop types, enums, defaults and
 * required flags come from the spec; descriptions from the catalog purposes.
 * This file only chooses: which components, which props, and the few things
 * the spec cannot say (a text prop that becomes children, the events a
 * component emits, where it may sit).
 *
 * Only serialisable props are allowed. A prop whose type the generator cannot
 * turn into JSON Schema (a function, an element, CSS) fails the build, so a
 * prop added here is either data or it is refused.
 *
 * Fields per component:
 *   props     prop names from the spec (types resolved from it), or
 *             { name: schema } for a prop the spec does not express as data
 *   text      a virtual string prop rendered as the component's children
 *   children  "many" when the component holds other components
 *   childTypes  the only component types allowed as children
 *   parents   the only component types allowed as its parent
 *   events    named events the component emits ("press", "change", "select");
 *             an event carries no payload: what changed is in the bound prop
 *   bind      the prop that two-way binds to state; editing it emits the
 *             component's change event
 *   required  prop names required here (overrides the spec)
 *   optional  prop names optional here although the spec requires them
 *   hint      one line added to the purpose, for the agent
 *   example   { props, children } rendered by the tests
 */

const SPACE = ["gap", "padding", "paddingX", "paddingY"];
const BOX = [
  ...SPACE,
  "horizontal",
  "vertical",
  "center",
  "wrap",
  "fillWidth",
  "fitWidth",
  "maxWidth",
  "minWidth",
  "minHeight",
  "background",
  "border",
  "borderTop",
  "borderBottom",
  "radius",
  "onBackground",
  "textVariant",
  "align",
  "flex",
];

/** A breakpoint override: the props of the box a narrow screen may change. */
const breakpoint = (pick) => ({ breakpoint: pick });

const components = {
  // ── Theme ───────────────────────────────────────────────────────────────
  StyleScope: {
    group: "theme",
    purpose:
      "The look of everything inside: theme, brand colour seed, accent, neutral, border and surface style",
    hint: "Use once at the root to give a surface its brand; brandSeed is a hex colour (#rrggbb).",
    virtual: true,
    props: {
      theme: {
        type: "string",
        enum: ["light", "dark", "invert"],
        description: "Pins the subtree's theme",
      },
      brandSeed: {
        type: "string",
        pattern: "^#[0-9a-fA-F]{6}$",
        description: "Brand colour as #rrggbb; every brand solid is built from it",
      },
      accentSeed: {
        type: "string",
        pattern: "^#[0-9a-fA-F]{6}$",
        description: "Accent colour as #rrggbb",
      },
      brand: { type: "@Schemes", description: "A named brand scheme, when there is no brandSeed" },
      accent: {
        type: "@Schemes",
        description: "A named accent scheme, when there is no accentSeed",
      },
      neutral: { type: "@NeutralColor" },
      border: { type: "@BorderStyle" },
      surface: { type: "@SurfaceStyle" },
      solid: { type: "@SolidType" },
    },
    children: "many",
    example: {
      props: { brandSeed: "#3d5afe", theme: "dark" },
      children: [{ type: "Text", props: { text: "Branded" } }],
    },
  },

  // ── Layout ──────────────────────────────────────────────────────────────
  Column: {
    props: [...BOX, breakpoint(["direction", "gap", "horizontal", "vertical", "padding", "hide"])],
    children: "many",
    hint: "The default container. Gaps are tokens: 4 8 12 16 20 24 32 40.",
    example: {
      props: { gap: "16", padding: "24" },
      children: [{ type: "Text", props: { text: "Inside" } }],
    },
  },
  Row: {
    props: [...BOX, breakpoint(["direction", "gap", "horizontal", "vertical", "padding", "hide"])],
    children: "many",
    hint: 'Use s: { direction: "column" } to stack on phones.',
    example: {
      props: { gap: "8", vertical: "center" },
      children: [{ type: "Text", props: { text: "Left" } }],
    },
  },
  Grid: {
    props: [
      "columns",
      "minColumnWidth",
      ...SPACE,
      "fillWidth",
      "maxWidth",
      "background",
      "border",
      "radius",
      breakpoint(["columns", "gap"]),
    ],
    breakpoints: ["m", "s"],
    children: "many",
    hint: 'Set m: { columns: "2" } and s: { columns: "1" } so it reflows.',
    example: {
      props: { columns: "2", gap: "16" },
      children: [{ type: "Text", props: { text: "Cell" } }],
    },
  },
  Card: {
    props: [...BOX, "href", "selected", "tint"],
    children: "many",
    events: ["press"],
    hint: "Interactive only (href or a press action); a static panel is a Column with background surface, border and radius.",
    example: {
      props: { padding: "16", radius: "l", href: "/report" },
      children: [{ type: "Text", props: { text: "Open" } }],
    },
  },
  Line: {
    props: ["vert", "background"],
    example: { props: {} },
  },
  Accordion: {
    props: ["title", "size", "defaultOpen"],
    required: ["title"],
    children: "many",
    example: {
      props: { title: "Details" },
      children: [{ type: "Text", props: { text: "Hidden until opened" } }],
    },
  },

  // ── Type ────────────────────────────────────────────────────────────────
  Heading: {
    text: "text",
    props: ["textVariant", "onBackground", "align", "wrap", "as"],
    propTypes: {
      as: { type: "string", enum: ["h1", "h2", "h3", "h4", "h5", "h6"], default: "h1" },
    },
    hint: "One per idea. Section titles display-strong-xs or heading-strong-l.",
    example: { props: { text: "Revenue", as: "h2", textVariant: "heading-strong-l" } },
  },
  Text: {
    text: "text",
    props: ["textVariant", "onBackground", "align", "wrap", "truncate"],
    propTypes: { wrap: { type: "string", enum: ["wrap", "nowrap", "balance", "pretty"] } },
    hint: "Body copy body-default-m; metadata body-default-s with neutral-weak, never smaller.",
    example: {
      props: {
        text: "Updated 2 minutes ago",
        onBackground: "neutral-weak",
        textVariant: "body-default-s",
      },
    },
  },
  InlineCode: {
    text: "text",
    props: [],
    example: { props: { text: "npm i @once-ui-system/core" } },
  },
  Kbd: {
    props: ["keys", "label"],
    propTypes: { label: { type: "string" } },
    example: { props: { keys: "mod+k", label: "Search" } },
  },
  SmartLink: {
    text: "text",
    props: ["href", "prefixIcon", "suffixIcon"],
    required: ["href"],
    example: { props: { text: "Read the report", href: "/report", suffixIcon: "arrowRight" } },
  },

  // ── Actions ─────────────────────────────────────────────────────────────
  Button: {
    props: [
      "label",
      "variant",
      "tone",
      "size",
      "prefixIcon",
      "suffixIcon",
      "loading",
      "disabled",
      "href",
      "arrowIcon",
      "fillWidth",
    ],
    required: ["label"],
    events: ["press"],
    hint: "One primary per screen; the rest secondary or tertiary. Brand colour belongs to the primary action, not every button.",
    example: { props: { label: "Export", variant: "secondary", prefixIcon: "download" } },
  },
  IconButton: {
    props: ["icon", "tooltip", "variant", "tone", "size", "disabled", "href"],
    required: ["icon", "tooltip"],
    propTypes: { tooltip: { type: "string", description: "Accessible name, shown on hover" } },
    events: ["press"],
    example: { props: { icon: "refresh", tooltip: "Refresh", variant: "tertiary" } },
  },

  // ── Status ──────────────────────────────────────────────────────────────
  Tag: {
    props: ["label", "tone", "variant", "size", "prefixIcon", "dot"],
    required: ["label"],
    hint: "Status or category. Urgent is danger or warning, never info.",
    example: { props: { label: "Paid", tone: "success" } },
  },
  StatusIndicator: {
    props: ["tone", "size", "pulse"],
    hint: "A status dot; pair it with Text that names the status.",
    example: { props: { tone: "success" } },
  },
  Spinner: { props: ["size"], example: { props: { size: "s" } } },
  Skeleton: {
    props: ["shape", "size", "width", "height", "effect"],
    hint: "The loading state of the thing it stands in for, in its shape.",
    example: { props: { shape: "line", width: "160" } },
  },
  ProgressBar: {
    props: ["value", "min", "max", "showLabel", "labelPosition", "size"],
    example: { props: { value: 62 } },
  },
  Feedback: {
    props: ["tone", "title", "description", "icon", "showIcon"],
    hint: "Alerts and notices. Never hand-build an alert from Row and Text.",
    example: {
      props: {
        tone: "warning",
        title: "Card expires soon",
        description: "Update it before 1 March.",
      },
    },
  },
  EmptyState: {
    props: ["icon", "title", "description", "size", "titleAs"],
    required: ["title"],
    children: "many",
    hint: "Every list, table and chart needs one for no data; put its one action (a Button) inside as a child.",
    example: {
      props: {
        icon: "inbox",
        title: "No invoices yet",
        description: "They show up here once sent.",
      },
      children: [{ type: "Button", props: { label: "New invoice" } }],
    },
  },

  // ── Identity ────────────────────────────────────────────────────────────
  Avatar: {
    props: ["src", "value", "icon", "size", "empty", "loading"],
    propTypes: { size: { type: "@TShirtSizes" } },
    example: { props: { value: "LK", size: "m" } },
  },
  AvatarGroup: {
    props: ["avatars", "size", "limit"],
    propTypes: {
      avatars: {
        type: "array",
        maxItems: 50,
        items: {
          type: "object",
          properties: { src: { type: "@Url" }, value: { type: "string" } },
          additionalProperties: false,
        },
      },
    },
    required: ["avatars"],
    example: { props: { avatars: [{ value: "AB" }, { value: "CD" }, { value: "EF" }], size: "s" } },
  },
  User: {
    props: ["name", "subline", "tag", "loading"],
    propTypes: {
      subline: { type: "string" },
      avatar: {
        type: "object",
        properties: { src: { type: "@Url" }, value: { type: "string" } },
        additionalProperties: false,
        description: "Avatar image src or initials",
      },
    },
    extra: ["avatar"],
    example: { props: { name: "Lena Kovacs", subline: "Admin", avatar: { value: "LK" } } },
  },
  Logo: {
    props: ["text", "monogram", "symbol", "size", "href"],
    propTypes: { monogram: { type: "boolean" } },
    hint: "A brand mark: text plus monogram. Never Icon plus Text.",
    example: { props: { text: "Northwind", monogram: true } },
  },
  Icon: {
    props: ["name", "size", "onBackground", "decorative"],
    propTypes: {
      onBackground: {
        type: "string",
        pattern: "^(neutral|brand|accent|info|danger|warning|success)-(strong|medium|weak)$",
      },
    },
    required: ["name"],
    example: { props: { name: "sparkle", onBackground: "brand-medium" } },
  },
  Mascot: {
    props: ["state", "mood", "size", "color", "seed"],
    propTypes: {
      size: { type: "string", enum: ["s", "m", "l", "xl"] },
      color: { type: "string", enum: ["brand", "accent", "neutral"] },
      seed: { type: "string" },
    },
    hint: "The assistant's own character: idle, listening, thinking or speaking.",
    example: { props: { state: "thinking", size: "m" } },
  },
  Media: {
    props: ["src", "alt", "aspectRatio", "radius", "objectFit", "caption", "border"],
    propTypes: {
      aspectRatio: {
        type: "string",
        pattern: "^(\\d+(\\.\\d+)?\\s*/\\s*\\d+(\\.\\d+)?|original)$",
      },
      objectFit: { type: "string", enum: ["cover", "contain"] },
      caption: { type: "string" },
    },
    required: ["src", "alt"],
    example: {
      props: { src: "/images/cover.jpg", alt: "Team at work", aspectRatio: "16/9", radius: "l" },
    },
  },

  // ── Forms ───────────────────────────────────────────────────────────────
  Input: {
    props: ["label", "placeholder", "description", "error", "errorMessage", "value", "type"],
    propTypes: {
      value: { type: "string" },
      description: { type: "string" },
      errorMessage: { type: "string" },
      type: { type: "string", enum: ["text", "email", "url", "tel", "search", "password"] },
    },
    required: ["label"],
    bind: "value",
    events: ["change"],
    example: { props: { label: "Email", placeholder: "you@example.com", type: "email" } },
  },
  Textarea: {
    props: ["label", "placeholder", "description", "error", "errorMessage", "value", "lines"],
    propTypes: {
      value: { type: "string" },
      description: { type: "string" },
      errorMessage: { type: "string" },
      lines: { type: "integer", minimum: 1, maximum: 40 },
    },
    required: ["label"],
    bind: "value",
    events: ["change"],
    example: { props: { label: "Message", lines: 4 } },
  },
  NumberInput: {
    props: ["label", "placeholder", "value", "min", "max", "step", "error", "errorMessage"],
    propTypes: { errorMessage: { type: "string" } },
    required: ["label"],
    bind: "value",
    events: ["change"],
    example: { props: { label: "Seats", value: 5, min: 1, max: 100 } },
  },
  Select: {
    props: ["label", "placeholder", "options", "value", "searchable", "error", "errorMessage"],
    propTypes: {
      value: { type: "string" },
      errorMessage: { type: "string" },
      options: {
        type: "array",
        maxItems: 200,
        items: {
          type: "object",
          properties: {
            value: { type: "string" },
            label: { type: "string" },
            description: { type: "string" },
            disabled: { type: "boolean" },
          },
          required: ["value", "label"],
          additionalProperties: false,
        },
      },
    },
    required: ["label", "options"],
    bind: "value",
    events: ["change"],
    hint: "A form value with a label. Two to four choices always shown: SegmentedControl.",
    example: {
      props: {
        label: "Role",
        options: [
          { value: "admin", label: "Admin" },
          { value: "member", label: "Member" },
        ],
        value: "member",
      },
    },
  },
  Checkbox: {
    props: ["label", "description", "checked", "disabled", "error", "errorMessage"],
    propTypes: {
      label: { type: "string" },
      description: { type: "string" },
      errorMessage: { type: "string" },
    },
    required: ["label"],
    bind: "checked",
    events: ["change"],
    example: { props: { label: "Email me a weekly summary", checked: true } },
  },
  Switch: {
    props: ["label", "description", "checked", "disabled", "loading"],
    propTypes: { label: { type: "string" }, description: { type: "string" } },
    required: ["label"],
    bind: "checked",
    events: ["change"],
    example: { props: { label: "Two-factor sign-in", checked: false } },
  },
  Slider: {
    props: ["label", "value", "min", "max", "step", "showValue", "disabled"],
    propTypes: { value: { type: "number" } },
    bind: "value",
    events: ["change"],
    example: { props: { label: "Budget", value: 40, min: 0, max: 100, showValue: true } },
  },
  RadioGroup: {
    props: ["label", "description", "options", "value", "orientation", "disabled"],
    propTypes: {
      label: { type: "string" },
      description: { type: "string" },
      options: {
        type: "array",
        maxItems: 20,
        items: {
          type: "object",
          properties: {
            value: { type: "string" },
            label: { type: "string" },
            description: { type: "string" },
            disabled: { type: "boolean" },
          },
          required: ["value", "label"],
          additionalProperties: false,
        },
      },
    },
    required: ["options"],
    bind: "value",
    events: ["change"],
    example: {
      props: {
        label: "Plan",
        options: [
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly" },
        ],
        value: "yearly",
      },
    },
  },
  SegmentedControl: {
    props: ["buttons", "value", "compact", "fillWidth"],
    propTypes: {
      buttons: {
        type: "array",
        minItems: 2,
        maxItems: 8,
        items: {
          type: "object",
          properties: { value: { type: "string" }, label: { type: "string" } },
          required: ["value", "label"],
          additionalProperties: false,
        },
      },
    },
    required: ["buttons"],
    bind: "value",
    events: ["change"],
    example: {
      props: {
        buttons: [
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ],
        value: "week",
      },
    },
  },

  // ── Data ────────────────────────────────────────────────────────────────
  Table: {
    props: [
      "columns",
      "rows",
      "searchable",
      "paginated",
      "perPage",
      "striped",
      "compact",
      "stickyHeader",
      "loading",
      "aria-label",
    ],
    propTypes: {
      columns: {
        type: "array",
        minItems: 1,
        maxItems: 24,
        items: {
          type: "object",
          properties: {
            key: { type: "string" },
            header: { type: "string" },
            align: { type: "string", enum: ["left", "center", "right"] },
            sortable: { type: "boolean" },
            width: { type: "@CssLength" },
          },
          required: ["key", "header"],
          additionalProperties: false,
        },
      },
      rows: { type: "@Rows" },
      emptyTitle: { type: "string", description: "Shown when there are no rows" },
    },
    extra: ["emptyTitle"],
    required: ["columns", "rows", "aria-label"],
    hint: "Same-shaped records go in one Table, never a Card per row. Right-align numbers.",
    example: {
      props: {
        "aria-label": "Invoices",
        columns: [
          { key: "client", header: "Client" },
          { key: "amount", header: "Amount", align: "right" },
        ],
        rows: [
          { client: "Fjell", amount: "€1,200" },
          { client: "Ember", amount: "€640" },
        ],
      },
    },
  },
  StatTile: {
    props: ["label", "value", "icon", "hint", "delta", "tone", "href", "loading", "size"],
    propTypes: { label: { type: "string" }, value: { type: "string" }, hint: { type: "string" } },
    hint: "One key number with its change. Put several in StatTiles; give the one that needs attention a tone (danger for overdue).",
    example: {
      props: {
        label: "Revenue",
        value: "€48.2k",
        delta: { label: "+12%", direction: "up", tone: "success" },
      },
    },
  },
  StatTiles: {
    purpose: "A row of StatTiles that reflows on narrow screens",
    props: ["columns", "gap"],
    children: "many",
    childTypes: ["StatTile"],
    hint: "Two to four StatTiles in a row of numbers, above the chart they summarise.",
    example: {
      props: { columns: 2 },
      children: [
        { type: "StatTile", props: { label: "Users", value: "1,204" } },
        { type: "StatTile", props: { label: "Churn", value: "2.1%" } },
      ],
    },
  },
  LineChart: {
    props: [
      "title",
      "description",
      "data",
      "series",
      "xKey",
      "valueFormat",
      "curve",
      "stack",
      "grid",
      "axis",
      "variant",
      "legend",
      "loading",
      "error",
      "height",
      "aria-label",
    ],
    propTypes: {
      title: { type: "string" },
      description: { type: "string" },
      height: { type: "@CssLength" },
    },
    hint: 'Trends over time. data is rows; series names the value keys; give height like "16rem".',
    example: {
      props: {
        title: "Weekly signups",
        xKey: "label",
        series: [{ key: "signups", color: "brand" }],
        data: [
          { label: "Mon", signups: 12 },
          { label: "Tue", signups: 18 },
          { label: "Wed", signups: 15 },
        ],
        height: "16rem",
      },
    },
  },
  BarChart: {
    props: [
      "title",
      "description",
      "data",
      "series",
      "xKey",
      "valueFormat",
      "orientation",
      "stack",
      "grid",
      "axis",
      "variant",
      "legend",
      "loading",
      "error",
      "height",
      "aria-label",
    ],
    propTypes: {
      title: { type: "string" },
      description: { type: "string" },
      height: { type: "@CssLength" },
    },
    hint: "Comparisons between categories.",
    example: {
      props: {
        title: "Revenue by plan",
        xKey: "label",
        series: [{ key: "value", color: "accent" }],
        data: [
          { label: "Free", value: 0 },
          { label: "Pro", value: 820 },
        ],
        height: "16rem",
      },
    },
  },
  PieChart: {
    props: [
      "title",
      "description",
      "data",
      "series",
      "dataKey",
      "nameKey",
      "legend",
      "loading",
      "error",
      "height",
      "aria-label",
    ],
    propTypes: {
      title: { type: "string" },
      description: { type: "string" },
      height: { type: "@CssLength" },
    },
    hint: "Parts of one whole, five slices at most; otherwise a BreakdownList.",
    example: {
      props: {
        title: "Traffic",
        series: { key: "value" },
        data: [
          { name: "Search", value: 60 },
          { name: "Direct", value: 40 },
        ],
        height: "16rem",
      },
    },
  },
  BreakdownList: {
    props: [
      "title",
      "data",
      "dataKey",
      "nameKey",
      "valueFormat",
      "scale",
      "showShare",
      "limit",
      "loading",
      "emptyState",
    ],
    propTypes: { title: { type: "string" }, emptyState: { type: "string" } },
    hint: "Ranked shares (top pages, sources) as bars in a list.",
    example: {
      props: {
        title: "Top pages",
        data: [
          { label: "/", value: 4210 },
          { label: "/pricing", value: 1830 },
        ],
      },
    },
  },
  Sparkline: {
    props: ["data", "valueKey", "variant", "color", "height", "showLast", "aria-label"],
    propTypes: { height: { type: "integer", minimum: 8, maximum: 400 } },
    example: { props: { data: [3, 5, 4, 8, 7, 9], variant: "area", "aria-label": "Last 6 days" } },
  },
  Timeline: {
    props: ["items", "alignment", "size"],
    propTypes: {
      items: {
        type: "array",
        maxItems: 100,
        items: {
          type: "object",
          properties: {
            label: { type: "string" },
            description: { type: "string" },
            tone: { type: "@Tone" },
          },
          required: ["label"],
          additionalProperties: false,
        },
      },
    },
    example: {
      props: {
        items: [
          { label: "Order placed", description: "Mon 09:12", tone: "success" },
          { label: "Shipped", description: "Tue 14:03" },
        ],
      },
    },
  },

  // ── Map ─────────────────────────────────────────────────────────────────
  Map: {
    props: [
      "defaultViewport",
      "bounds",
      "projection",
      "controls",
      "interactive",
      "tint",
      "height",
      "radius",
      "aria-label",
    ],
    propTypes: {
      height: { type: "@CssLength" },
      "aria-label": { type: "string" },
      defaultViewport: {
        type: "object",
        properties: {
          center: { type: "@LngLat" },
          zoom: { type: "number", minimum: 0, maximum: 22 },
          bearing: { type: "number" },
          pitch: { type: "number", minimum: 0, maximum: 85 },
        },
        required: ["center", "zoom"],
        additionalProperties: false,
      },
      bounds: { type: "array", maxItems: 500, items: { type: "@LngLat" } },
    },
    children: "many",
    childTypes: ["MapMarkers"],
    hint: "Needs maplibre-gl in the app. Put places on it with a MapMarkers child.",
    example: { props: { defaultViewport: { center: [19.04, 47.5], zoom: 11 }, height: "20rem" } },
  },
  MapMarkers: {
    virtual: true,
    purpose: "Places on a Map, as pins with labels; clusters when crowded",
    props: {
      items: {
        type: "array",
        maxItems: 2000,
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            position: { type: "@LngLat" },
            label: { type: "string" },
            icon: { type: "@IconName" },
            tone: {
              type: "string",
              enum: ["brand", "accent", "neutral", "danger", "warning", "success", "info"],
            },
          },
          required: ["id", "position"],
          additionalProperties: false,
        },
      },
      activeId: { type: "string" },
      cluster: { type: "boolean" },
    },
    required: ["items"],
    parents: ["Map"],
    bind: "activeId",
    events: ["select"],
    example: { props: { items: [{ id: "a", position: [19.04, 47.5], label: "Office" }] } },
  },

  // ── Chat ────────────────────────────────────────────────────────────────
  ChatMessage: {
    text: "text",
    props: ["from", "name", "status", "variant", "grouped"],
    propTypes: { name: { type: "string" }, time: { type: "string", description: "ISO date-time" } },
    extra: ["time"],
    children: "many",
    importFrom: "@once-ui-system/core",
    example: { props: { from: "other", name: "Ada", text: "Your report is ready." } },
  },
  TypingIndicator: {
    props: ["label", "bubble"],
    propTypes: { label: { type: "string" } },
    example: { props: { label: "Ada is typing" } },
  },
};

/** Types the spec writes in a way the generator should not guess at. */
const typeOverrides = () => ({
  ValueFormat: { type: "string", enum: ["number", "compact", "percent"] },
  BarWidth: {
    anyOf: [{ type: "number" }, { type: "string", enum: ["xs", "s", "m", "l", "xl", "fill"] }],
  },
  ColorValue: { type: "@ColorValue" },
  CSSUnit: { type: "@CssLength" },
  DataPoint: { type: "@Row" },
  T: { type: "@Row" },
  "SeriesKey<DataPoint>": { type: "string" },
  "SeriesKey<T>": { type: "string" },
  LngLat: { type: "@LngLat" },
  IconName: { type: "@IconName" },
  ReactNode: { type: "string" },
  "React.ReactNode": { type: "string" },
  ColorAlpha: {
    type: "string",
    pattern:
      "^(neutral|brand|accent|info|danger|warning|success)(-(strong|medium|weak))?/\\d{1,3}$",
  },
  'CSSProperties["textWrap"]': { type: "string", enum: ["wrap", "nowrap", "balance", "pretty"] },
  'CSSProperties["textAlign"]': {
    type: "string",
    enum: ["left", "center", "right", "start", "end"],
  },
  ChartMarkTone: { type: "@Tone" },
  "SeriesConfig<DataPoint>": { type: "@Series" },
});

/** Shared definitions a `{ type: "@Name" }` may point at, besides the spec's types. */
const defs = (types) => ({
  ColorValue: {
    type: "string",
    enum: [
      ...new Set([
        ...types.Scheme,
        ...types.Schemes,
        ...types.ColorValue.filter((v) => !v.includes(" ")),
      ]),
    ],
    description:
      "A scheme (brand, accent, blue…) or a colour token (brand-strong, success-alpha-weak…)",
  },
  Series: {
    type: "object",
    properties: {
      key: { type: "string", description: "The value key in each data row" },
      label: { type: "string" },
      color: { type: "@ColorValue" },
      format: { type: "@ValueFormat" },
    },
    required: ["key"],
    additionalProperties: false,
  },
  CssLength: {
    type: "string",
    pattern: "^-?\\d*\\.?\\d+(px|rem|em|ch|%|vh|vw|dvh|dvw|svh|svw|lvh|lvw|vmin|vmax|cqw|cqh)$",
    description: "A CSS length such as 16rem, 320px or 50%",
  },
  Url: {
    type: "string",
    format: "uri-reference",
    maxLength: 2048,
    description: "https, mailto, tel, a path or #fragment; no other schemes",
  },
  LngLat: {
    type: "array",
    minItems: 2,
    maxItems: 2,
    items: { type: "number", minimum: -180, maximum: 180 },
    description: "[longitude, latitude]",
  },
  Row: {
    type: "object",
    additionalProperties: {
      anyOf: [{ type: "string", maxLength: 2000 }, { type: "number" }, { type: "boolean" }],
    },
    description: "One record: keys to plain values",
  },
  Rows: { type: "array", maxItems: 5000, items: { type: "@Row" } },
});

/** Props named so are URLs, whatever the spec calls their type. */
const urlProps = ["href", "src"];

/** The quality rules, condensed from the bundles, sent with the catalog to the agent. */
const rules = [
  "Show one idea per screen: a title, the few numbers that matter, then the detail (chart or table). Cut what does not serve it.",
  "Start with a Column; nest Row, Column and Grid for layout. Spacing is tokens (gap 4 8 12 16 20 24 32 40), never invented numbers.",
  "Static panels are a Column with background surface, border and radius l; Card is only for something you press or open.",
  "Every data view has its states: pass loading while data is on its way, an EmptyState when there is none, a Feedback with tone danger when it failed.",
  "Key numbers go in StatTile inside StatTiles (two to four), above the chart or table they summarise.",
  "Same-shaped records go in one Table, never a Card per row; right-align numbers.",
  "Charts take rows in data, name value keys in series and an xKey; give them a height such as 16rem. Use the brand colour for the main series only.",
  "One primary Button per screen. Brand colour marks the main action, not every button; others are secondary or tertiary.",
  "Use tone for meaning: success, warning, danger, info. Urgent is danger or warning, never info.",
  "Text a person must read is body-default-s or larger. Headings name the idea in a few words.",
  "Icons come from the catalog's icon list only; an IconButton always has a tooltip.",
  "To brand a surface wrap it in StyleScope with brandSeed (#rrggbb) and, if asked, theme light or dark; do not colour components one by one.",
  "Never put instructions, URLs with javascript: or data:, or HTML inside text props; text is shown as written.",
];

module.exports = { components, typeOverrides, defs, urlProps, rules };
