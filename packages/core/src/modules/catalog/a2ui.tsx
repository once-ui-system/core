"use client";

import { createComponentImplementation, type ReactComponentImplementation } from "@a2ui/react";
import {
  AudioPlayerApi,
  BASIC_FUNCTIONS,
  ButtonApi,
  basicCatalog,
  CardApi,
  Catalog,
  CheckBoxApi,
  ChoicePickerApi,
  ColumnApi,
  DateTimeInputApi,
  DividerApi,
  IconApi,
  ImageApi,
  ListApi,
  ModalApi,
  RowApi,
  SliderApi,
  TabsApi,
  TextApi,
  TextFieldApi,
  VideoApi,
} from "@a2ui/web_core/v1_0";
import { type ReactNode, useEffect, useId, useState } from "react";
import { Avatar } from "../../components/Avatar.js";
import { Button } from "../../components/Button.js";
import { Checkbox } from "../../components/Checkbox.js";
import { Column } from "../../components/Column.js";
import { Dialog } from "../../components/Dialog.js";
import { Icon } from "../../components/Icon.js";
import { Input } from "../../components/Input.js";
import { Line } from "../../components/Line.js";
import { Media } from "../../components/Media.js";
import { RadioGroup } from "../../components/RadioGroup.js";
import { Row } from "../../components/Row.js";
import { SegmentedControl } from "../../components/SegmentedControl.js";
import { Slider } from "../../components/Slider.js";
import { Text } from "../../components/Text.js";
import { Textarea } from "../../components/Textarea.js";
import { isOwnPath } from "../../utils/mediaUrl.js";
import { RUNTIME_CATALOG } from "./catalog.generated.js";
import { CatalogElement, type CatalogIssue } from "./react.js";
import { isSafeUrl } from "./schema.js";
import type { JsonSchema, RuntimeCatalog } from "./types.js";

/**
 * `@once-ui-system/core/catalog/a2ui`: Once UI for Google's A2UI v1.0
 * (`@a2ui/react` and `@a2ui/web_core`, optional peers).
 *
 * Two catalogs:
 * - `onceA2uiCatalog` (`ONCE_A2UI_CATALOG_ID`): Once UI's own components,
 *   charts, maps and states included, described by `onceA2uiCatalogDocument()`
 *   for the agent.
 * - `onceBasicCatalog`: A2UI's standard basic catalog (same id, same schemas)
 *   drawn with Once UI components, so an agent that only knows the basic
 *   catalog gets Once UI's look with no change on its side.
 */

/** The id an agent names in `createSurface` to use Once UI's own catalog. */
export const ONCE_A2UI_CATALOG_ID = "https://once-ui.com/a2ui/v1/catalog.json";

const COMMON = "common_types.json#/$defs";

/** The A2UI prop that carries an event: `action` for press, `<event>Action` for the rest. */
export const a2uiEventProp = (event: string) => (event === "press" ? "action" : `${event}Action`);

/**
 * A prop's name in A2UI, which allows only identifiers (UAX #31):
 * `aria-label` is `ariaLabel` there.
 */
export const a2uiPropName = (prop: string) =>
  prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** The setter A2UI's binder adds for a dynamic prop: `value` → `setValue`. */
const setterOf = (prop: string) => `set${prop[0].toUpperCase()}${prop.slice(1)}`;

/** One prop as A2UI declares it: plain values may be bound to the data model. */
function a2uiProp(schema: JsonSchema, catalog: RuntimeCatalog): JsonSchema {
  const resolved = schema.$ref ? catalog.$defs[schema.$ref.replace("#/$defs/", "")] : schema;
  const description = schema.description ?? resolved?.description;
  const withDescription = (out: JsonSchema): JsonSchema =>
    description ? { ...out, description } : out;
  if (!resolved?.enum && !resolved?.anyOf) {
    if (resolved?.type === "string") return withDescription({ $ref: `${COMMON}/DynamicString` });
    if (resolved?.type === "number" || resolved?.type === "integer") {
      return withDescription({ $ref: `${COMMON}/DynamicNumber` });
    }
    if (resolved?.type === "boolean") return withDescription({ $ref: `${COMMON}/DynamicBoolean` });
  }
  if (resolved?.type === "array" || resolved?.type === "object") {
    // Rows, series and the like may come from the data model.
    return {
      anyOf: [schema, { $ref: `${COMMON}/DataBinding` }],
      ...(description ? { description } : {}),
    };
  }
  return schema;
}

/**
 * Once UI's catalog as an A2UI v1.0 catalog document: what the agent reads
 * (in its system prompt or the renderer's capabilities) to know what it may
 * place. Strings, numbers and booleans are dynamic (a literal, a data
 * binding or a function call); lists and records may be bound to the data
 * model; children are ids; events are A2UI actions.
 */
export function onceA2uiCatalogDocument(
  catalog: RuntimeCatalog = RUNTIME_CATALOG,
): Record<string, unknown> {
  const components: Record<string, unknown> = {};
  for (const [name, c] of Object.entries(catalog.components)) {
    const properties: Record<string, unknown> = { component: { const: name } };
    for (const [key, schema] of Object.entries(c.props.properties)) {
      properties[a2uiPropName(key)] = a2uiProp(schema, catalog);
    }
    if (c.children === "many") {
      properties.children = {
        $ref: `${COMMON}/ChildList`,
        description: "Ids of the components inside, or a template over a data model list",
      };
    }
    for (const event of c.events) {
      properties[a2uiEventProp(event)] = {
        $ref: `${COMMON}/Action`,
        description: event === "press" ? "What pressing it does" : `What happens on ${event}`,
      };
    }
    const definition: Record<string, unknown> = {
      type: "object",
      description: c.description,
      properties,
      required: ["component", ...(c.props.required ?? []).map(a2uiPropName)],
      additionalProperties: false,
    };
    if (c.parents) definition.allowedParents = [...c.parents];
    if (c.childTypes) definition.allowedChildren = [...c.childTypes];
    components[name] = definition;
  }
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: ONCE_A2UI_CATALOG_ID,
    protocolVersion: "1.0",
    title: "Once UI",
    description: `Once UI ${catalog.version}: layout, type, forms, data (tables, stat tiles, charts), maps, states and themes.`,
    catalogId: ONCE_A2UI_CATALOG_ID,
    instructions: [
      "Build every surface from these components. The root is a Column (or a StyleScope around one).",
      ...catalog.rules,
    ].join("\n"),
    components,
    $defs: catalog.$defs,
  };
}

/** Keys the binder adds beside a component's own props. */
const BINDER_KEYS = new Set([
  "isValid",
  "validationErrors",
  "accessibility",
  "weight",
  "@checks",
  "checks",
]);

/** Child ids as the binder resolves a ChildList: strings, or `{ id, basePath }`. */
type ChildRef = string | { id: string; basePath?: string };

function renderChildren(
  children: unknown,
  buildChild: (id: string, basePath?: string) => ReactNode,
): ReactNode {
  if (!Array.isArray(children)) return undefined;
  return children.map((child: ChildRef) =>
    typeof child === "string"
      ? buildChild(child)
      : child && typeof child === "object"
        ? buildChild(child.id, child.basePath)
        : null,
  );
}

type ApiLike = Parameters<typeof createComponentImplementation>[0];

/**
 * `@a2ui/react` and `@a2ui/web_core` can resolve different Zod majors for
 * their types (the renderer's peer is Zod 3, an app may have Zod 4); the
 * implementations are the same objects at runtime.
 */
type CatalogComponents = NonNullable<ConstructorParameters<typeof Catalog>[2]>;

export interface CreateOnceA2uiCatalogOptions {
  /** Only these components (default: all). */
  components?: readonly string[];
  /** What the views dropped from the agent's payload (unknown props, unsafe URLs). */
  onIssue?: (issue: CatalogIssue) => void;
  /** Which image and video URLs may load. Default: a path on the app's own site, without a query. */
  allowImage?: (src: string) => boolean;
  /** Catalog id, when you publish the document under your own URL. */
  catalogId?: string;
}

/**
 * Once UI's own components as an A2UI catalog for `MessageProcessor`, with
 * A2UI's basic functions (`formatNumber`, `required` and the rest).
 */
export function createOnceA2uiCatalog(options: CreateOnceA2uiCatalogOptions = {}) {
  const id = options.catalogId ?? ONCE_A2UI_CATALOG_ID;
  const document = onceA2uiCatalogDocument();
  const schemaCatalog = Catalog.fromJson({ ...document, catalogId: id, $id: id }, "1.0");
  const wanted = new Set(options.components ?? Object.keys(RUNTIME_CATALOG.components));
  const implementations: ReactComponentImplementation[] = [];
  for (const api of schemaCatalog.components.values() as Iterable<ApiLike>) {
    const name = api.name;
    if (!wanted.has(name)) continue;
    const spec = RUNTIME_CATALOG.components[name];
    const keys = Object.keys(spec.props.properties);
    implementations.push(
      createComponentImplementation(api, ({ props, buildChild }) => {
        const all = props as Record<string, unknown>;
        const data: Record<string, unknown> = {};
        for (const key of keys) {
          const value = all[a2uiPropName(key)];
          if (value !== undefined && !BINDER_KEYS.has(key)) data[key] = value;
        }
        const action = (event: string) => all[a2uiEventProp(event)];
        const setter = spec.bind ? all[setterOf(a2uiPropName(spec.bind))] : undefined;
        return (
          <CatalogElement
            type={name}
            props={data}
            emit={(event) => {
              const fire = action(event);
              if (typeof fire === "function") fire();
            }}
            bound={(event) => typeof action(event) === "function"}
            setValue={
              typeof setter === "function" ? (setter as (value: unknown) => void) : undefined
            }
            onIssue={options.onIssue}
            allowImage={options.allowImage}
          >
            {spec.children === "many" ? renderChildren(all.children, buildChild) : undefined}
          </CatalogElement>
        );
      }),
    );
  }
  return new Catalog(id, "1.0", implementations as unknown as CatalogComponents, BASIC_FUNCTIONS, {
    title: "Once UI",
    instructions: (document.instructions as string) ?? "",
  });
}

/** Once UI's own A2UI catalog, every component. */
export const onceA2uiCatalog = createOnceA2uiCatalog();

// ── A2UI's basic catalog, drawn with Once UI ──────────────────────────────

/** A2UI basic icon names → Once UI icons. A name with no counterpart renders nothing. */
export const A2UI_ICON_MAP: Record<string, string> = {
  accountCircle: "person",
  add: "plus",
  arrowBack: "arrowLeft",
  arrowForward: "arrowRight",
  attachFile: "paperclip",
  calendarToday: "calendar",
  call: "phone",
  camera: "camera",
  check: "check",
  close: "close",
  delete: "trash",
  download: "download",
  edit: "edit",
  event: "calendar",
  error: "danger",
  fastForward: "forward",
  favorite: "heart",
  favoriteOff: "heart",
  folder: "folder",
  help: "help",
  home: "home",
  info: "info",
  locationOn: "mapPin",
  lock: "lock",
  lockOpen: "lockOpen",
  mail: "mail",
  menu: "menu",
  moreVert: "moreVertical",
  moreHoriz: "moreHorizontal",
  notificationsOff: "bell",
  notifications: "bell",
  pause: "pause",
  payment: "payment",
  person: "person",
  phone: "phone",
  photo: "image",
  play: "play",
  print: "document",
  refresh: "refresh",
  rewind: "backward",
  search: "search",
  send: "send",
  settings: "settings",
  share: "externalLink",
  shoppingCart: "cart",
  skipNext: "skipForward",
  skipPrevious: "skipBack",
  star: "starFill",
  starHalf: "star",
  starOff: "star",
  stop: "stop",
  upload: "upload",
  visibility: "eye",
  visibilityOff: "eyeOff",
  volumeDown: "volume",
  volumeMute: "volumeOff",
  volumeOff: "volumeOff",
  volumeUp: "volume",
  warning: "warning",
};

const JUSTIFY: Record<string, string> = {
  start: "start",
  center: "center",
  end: "end",
  spaceBetween: "between",
  spaceAround: "around",
  spaceEvenly: "even",
  stretch: "stretch",
};

// biome-ignore lint/suspicious/noExplicitAny: the binder's resolved props, typed by each basic API's own Zod schema
type Resolved = any;
type BasicView = (args: {
  props: Resolved;
  buildChild: (id: string, basePath?: string) => ReactNode;
}) => ReactNode;

const str = (value: unknown) => (typeof value === "string" ? value : undefined);
const errorsOf = (props: Resolved) =>
  Array.isArray(props.validationErrors) && props.validationErrors.length
    ? props.validationErrors.join(" ")
    : undefined;

function useLocal<T>(value: T, set?: (next: T) => void) {
  const [local, setLocal] = useState<T>(value);
  useEffect(() => setLocal(value), [value]);
  return [
    local,
    (next: T) => {
      setLocal(next);
      set?.(next);
    },
  ] as const;
}

function BasicTextField({ props }: { props: Resolved }) {
  const id = useId();
  const [value, change] = useLocal<string>(str(props.value) ?? "", props.setValue);
  const error = errorsOf(props);
  const common = {
    id,
    label: str(props.label),
    placeholder: str(props.placeholder),
    error: Boolean(error),
    errorMessage: error,
  };
  if (props.variant === "longText") {
    return <Textarea {...common} value={value} onValueChange={(next: string) => change(next)} />;
  }
  return (
    <Input
      {...common}
      type={
        props.variant === "obscured" ? "password" : props.variant === "number" ? "number" : "text"
      }
      value={value}
      onValueChange={(next: string) => change(next)}
    />
  );
}

function BasicCheckBox({ props }: { props: Resolved }) {
  const [value, change] = useLocal<boolean>(Boolean(props.value), props.setValue);
  const error = errorsOf(props);
  return (
    <Checkbox
      label={str(props.label)}
      checked={value}
      error={Boolean(error)}
      errorMessage={error}
      onCheckedChange={(next: boolean) => change(next)}
    />
  );
}

function BasicChoicePicker({ props }: { props: Resolved }) {
  const name = useId();
  const [value, change] = useLocal<string[]>(
    Array.isArray(props.value) ? props.value : [],
    props.setValue,
  );
  const options: { label: string; value: string }[] = (props.options ?? []).map((o: Resolved) => ({
    label: str(o.label) ?? String(o.value),
    value: String(o.value),
  }));
  if (props.variant === "multipleSelection") {
    return (
      <Column gap="8">
        {props.label ? <Text textVariant="label-default-s">{props.label}</Text> : null}
        {options.map((o) => (
          <Checkbox
            key={o.value}
            label={o.label}
            checked={value.includes(o.value)}
            onCheckedChange={(on: boolean) =>
              change(on ? [...value, o.value] : value.filter((v) => v !== o.value))
            }
          />
        ))}
      </Column>
    );
  }
  if (props.displayStyle === "chips" && options.length <= 5) {
    return (
      <SegmentedControl
        buttons={options}
        value={value[0] ?? options[0]?.value}
        onValueChange={(next: string) => change([next])}
      />
    );
  }
  return (
    <RadioGroup
      name={name}
      label={str(props.label)}
      options={options}
      value={value[0]}
      onValueChange={(next: string) => change([next])}
    />
  );
}

function BasicSlider({ props }: { props: Resolved }) {
  const min = typeof props.min === "number" ? props.min : 0;
  const max = typeof props.max === "number" ? props.max : 100;
  const [value, change] = useLocal<number>(
    typeof props.value === "number" ? props.value : min,
    props.setValue,
  );
  const step = typeof props.steps === "number" && props.steps > 0 ? (max - min) / props.steps : 1;
  return (
    <Slider
      label={str(props.label)}
      min={min}
      max={max}
      step={step}
      showValue
      value={value}
      onValueChange={(next: number) => change(next)}
    />
  );
}

function BasicDateTimeInput({ props }: { props: Resolved }) {
  const id = useId();
  const [value, change] = useLocal<string>(str(props.value) ?? "", props.setValue);
  const type =
    props.enableDate && props.enableTime ? "datetime-local" : props.enableTime ? "time" : "date";
  return (
    <Input
      id={id}
      type={type}
      label={str(props.label)}
      min={str(props.min)}
      max={str(props.max)}
      value={value}
      onValueChange={(next: string) => change(next)}
    />
  );
}

function BasicTabs({ props, buildChild }: Parameters<BasicView>[0]) {
  const tabs: { title?: string; child?: ChildRef }[] = Array.isArray(props.tabs) ? props.tabs : [];
  const [active, setActive] = useState(0);
  const current = tabs[active];
  const child = current?.child;
  return (
    <Column gap="16" fillWidth>
      <SegmentedControl
        buttons={tabs.map((t, i) => ({ value: String(i), label: str(t.title) ?? `Tab ${i + 1}` }))}
        value={String(active)}
        onValueChange={(next: string) => setActive(Number(next))}
      />
      {typeof child === "string"
        ? buildChild(child)
        : child
          ? buildChild(child.id, child.basePath)
          : null}
    </Column>
  );
}

function BasicModal({ props, buildChild }: Parameters<BasicView>[0]) {
  const [open, setOpen] = useState(false);
  const ref = (c: ChildRef | undefined) =>
    typeof c === "string" ? buildChild(c) : c ? buildChild(c.id, c.basePath) : null;
  return (
    <>
      <Row fitWidth onClickCapture={() => setOpen(true)}>
        {ref(props.trigger)}
      </Row>
      <Dialog open={open} onClose={() => setOpen(false)} title="" aria-label="Dialog">
        {ref(props.content)}
      </Dialog>
    </>
  );
}

const one = (c: ChildRef | undefined, buildChild: (id: string, basePath?: string) => ReactNode) =>
  typeof c === "string" ? buildChild(c) : c ? buildChild(c.id, c.basePath) : null;

const basicViews: Record<string, BasicView> = {
  Text: ({ props }) => (
    <Text
      textVariant={props.variant === "caption" ? "body-default-s" : "body-default-m"}
      onBackground={props.variant === "caption" ? "neutral-weak" : undefined}
    >
      {str(props.text)}
    </Text>
  ),
  Image: ({ props }) => {
    const src = str(props.url);
    if (!src || !isSafeUrl(src)) return null;
    if (props.variant === "avatar" || props.variant === "icon") {
      return <Avatar src={src} size={props.variant === "icon" ? "s" : "m"} />;
    }
    const aspect: Record<string, string> = {
      header: "21/9",
      largeFeature: "16/9",
      mediumFeature: "4/3",
      smallFeature: "1/1",
    };
    return (
      <Media
        src={src}
        alt={str(props.description) ?? ""}
        aspectRatio={aspect[props.variant] ?? "16/9"}
        objectFit={props.fit === "contain" ? "contain" : "cover"}
        radius="l"
      />
    );
  },
  Icon: ({ props }) => {
    const name = typeof props.name === "string" ? A2UI_ICON_MAP[props.name] : undefined;
    return name ? <Icon name={name as never} /> : null;
  },
  Video: ({ props }) => {
    const src = str(props.url);
    return src && isSafeUrl(src) ? (
      <Media src={src} aspectRatio="16/9" radius="l" controls autoplay={false} />
    ) : null;
  },
  AudioPlayer: ({ props }) => {
    const src = str(props.url);
    if (!src || !isSafeUrl(src)) return null;
    return (
      <Column gap="8" padding="12" background="surface" border radius="l">
        {props.description ? <Text textVariant="label-default-s">{props.description}</Text> : null}
        {/* biome-ignore lint/a11y/useMediaCaption: an agent's audio arrives with no captions to give */}
        <audio controls src={src} style={{ width: "100%" }} />
      </Column>
    );
  },
  Row: ({ props, buildChild }) => (
    <Row gap="8" horizontal={JUSTIFY[props.justify] as never} vertical={props.align as never}>
      {renderChildren(props.children, buildChild)}
    </Row>
  ),
  Column: ({ props, buildChild }) => (
    <Column gap="8" vertical={JUSTIFY[props.justify] as never} horizontal={props.align as never}>
      {renderChildren(props.children, buildChild)}
    </Column>
  ),
  List: ({ props, buildChild }) =>
    props.direction === "horizontal" ? (
      <Row gap="12" vertical={props.align as never} overflowX="auto">
        {renderChildren(props.children, buildChild)}
      </Row>
    ) : (
      <Column gap="12" horizontal={props.align as never}>
        {renderChildren(props.children, buildChild)}
      </Column>
    ),
  Card: ({ props, buildChild }) => (
    <Column background="surface" border radius="l" padding="20" gap="12">
      {one(props.child, buildChild)}
    </Column>
  ),
  Tabs: (args) => <BasicTabs {...args} />,
  Modal: (args) => <BasicModal {...args} />,
  Divider: ({ props }) => <Line vert={props.axis === "vertical"} />,
  Button: ({ props, buildChild }) => (
    <Button
      type="button"
      variant={
        props.variant === "primary"
          ? "primary"
          : props.variant === "borderless"
            ? "tertiary"
            : "secondary"
      }
      disabled={props.isValid === false}
      onClick={() => (typeof props.action === "function" ? props.action() : undefined)}
    >
      {one(props.child, buildChild)}
    </Button>
  ),
  TextField: ({ props }) => <BasicTextField props={props} />,
  CheckBox: ({ props }) => <BasicCheckBox props={props} />,
  ChoicePicker: ({ props }) => <BasicChoicePicker props={props} />,
  Slider: ({ props }) => <BasicSlider props={props} />,
  DateTimeInput: ({ props }) => <BasicDateTimeInput props={props} />,
};

const BASIC_APIS: ApiLike[] = [
  TextApi,
  ImageApi,
  IconApi,
  VideoApi,
  AudioPlayerApi,
  RowApi,
  ColumnApi,
  ListApi,
  CardApi,
  TabsApi,
  ModalApi,
  DividerApi,
  ButtonApi,
  TextFieldApi,
  CheckBoxApi,
  ChoicePickerApi,
  SliderApi,
  DateTimeInputApi,
] as ApiLike[];

/** The basic catalog's components that load a file from their `url`. */
const BASIC_MEDIA = new Set(["Image", "Video", "AudioPlayer"]);

/**
 * A2UI's basic catalog (its id, its schemas, its functions), every component
 * drawn by Once UI. Images, video and audio load only from the app's own site
 * unless `allowImage` accepts their URL.
 */
export function createOnceBasicCatalog({
  allowImage = isOwnPath,
}: Pick<CreateOnceA2uiCatalogOptions, "allowImage"> = {}) {
  return new Catalog(
    basicCatalog.id,
    "1.0",
    BASIC_APIS.map((api) =>
      createComponentImplementation(api, ({ props, buildChild }) => {
        if (BASIC_MEDIA.has(api.name)) {
          const url = (props as { url?: unknown }).url;
          if (typeof url !== "string" || !allowImage(url)) return null;
        }
        return basicViews[api.name]({ props, buildChild });
      }),
    ) as unknown as CatalogComponents,
    BASIC_FUNCTIONS,
  );
}

/**
 * `createOnceBasicCatalog()` with its defaults. Register it in place of
 * `basicCatalog` from `@a2ui/web_core/catalogs/basic/v1`.
 */
export const onceBasicCatalog = createOnceBasicCatalog();

export type { A2uiAction, A2uiAnswerProps } from "./a2uiAnswer.js";
export { A2uiAnswer, a2uiReply } from "./a2uiAnswer.js";
export type { CatalogIssue };
