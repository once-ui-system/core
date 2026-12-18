"use client";

import {
  ColorInput,
  Column,
  Dropdown,
  Flex,
  Icon,
  IconButton,
  type IconName,
  Input,
  Line,
  MASCOT_ACCESSORIES,
  MASCOT_DESIGN_DEFAULTS,
  MASCOT_DESIGN_RANGES,
  MASCOT_MEDIUMS,
  Mascot,
  type MascotAccessory,
  type MascotDesign,
  type MascotMedium,
  type MascotMood,
  type MascotProps,
  type MascotState,
  mascotDesignProps,
  mascotLook,
  Option,
  parseMascotDesign,
  Scroller,
  Slider,
  Switch,
  Text,
  ToggleButton,
} from "@once-ui-system/core";
import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import classNames from "./internal/cx.js";
import { mergeLabels } from "./internal/labels.js";
import {
  designJson,
  designJsx,
  download,
  standaloneSvg,
  svgToPng,
} from "./internal/mascotExport.js";
import { radioGroupKeyDown } from "./internal/radioKeys.js";
import styles from "./MascotPanel.module.scss";
import swatchStyles from "./StylePanel.module.scss";
import {
  StylePanelGroup as Group,
  StylePanelOptions as Options,
  StylePanelRow as Row,
  type StyleGroupProps,
  type StylePanelSize,
  StylePanelSizeContext,
  StylePanelStackedContext,
  type StyleRowProps,
  useGroupName,
} from "./StylePanelSections.js";

/* ---- labels -------------------------------------------------------------- */

type GroupKey = "preview" | "body" | "eyes" | "face" | "accessories" | "working" | "motion";
type EyeShape = "tile" | "pill" | "round" | "wide" | "dot";
type Scheme = "brand" | "accent" | "neutral";

/** A group's heading. */
export interface MascotPanelHeading {
  title?: string;
  description?: string;
}

/** Every string MascotPanel shows or announces. Omitted ones keep the English default. */
export interface MascotPanelLabels {
  groups?: Partial<Record<GroupKey, MascotPanelHeading>>;
  rows?: Partial<
    Record<
      | "seed"
      | "color"
      | "roundness"
      | "aspect"
      | "surface"
      | "medium"
      | "eyes"
      | "eyeSize"
      | "eyeSpacing"
      | "eyeHeight"
      | "eyeColor"
      | "mouth"
      | "brows"
      | "cheeks"
      | "accessories"
      | "accessoryColor"
      | "working"
      | "sides"
      | "face"
      | "personality"
      | "state"
      | "mood",
      string
    >
  >;
  options?: {
    colors?: Partial<Record<Scheme | "custom", string>>;
    surface?: Partial<Record<NonNullable<MascotDesign["surface"]>, string>>;
    medium?: Partial<Record<MascotMedium, string>>;
    eyes?: Partial<Record<EyeShape, string>>;
    mouth?: Partial<Record<NonNullable<MascotDesign["mouth"]>, string>>;
    personality?: Partial<Record<NonNullable<MascotDesign["personality"]>, string>>;
    working?: Partial<Record<"none" | "cube" | "d20", string>>;
    sides?: Partial<Record<"classic" | "tints" | "mono", string>>;
    face?: Partial<Record<"3d" | "flat", string>>;
    state?: Partial<Record<MascotState, string>>;
    mood?: Partial<Record<MascotMood, string>>;
    accessories?: Partial<Record<MascotAccessory, string>>;
  };
  actions?: Partial<
    Record<
      "more" | "randomize" | "reset" | "copyJson" | "copyJsx" | "downloadSvg" | "downloadPng",
      string
    >
  >;
  /** What screen readers hear for the preview. */
  preview?: string;
  /** The Seed row's placeholder. */
  seedPlaceholder?: string;
  /** The colour swatches' names: `(name) => string`. */
  colorSwatch?: (name: string) => string;
}

type Complete<T> = {
  [K in keyof T]-?: NonNullable<T[K]> extends (...args: never[]) => unknown
    ? NonNullable<T[K]>
    : NonNullable<T[K]> extends object
      ? Complete<NonNullable<T[K]>>
      : NonNullable<T[K]>;
};
type ResolvedLabels = Complete<MascotPanelLabels>;

const MOODS: MascotMood[] = [
  "neutral",
  "happy",
  "surprised",
  "sad",
  "skeptical",
  "wink",
  "focused",
  "determined",
  "love",
  "excited",
  "laughing",
  "embarrassed",
  "crying",
  "angry",
  "confused",
];
const STATES: MascotState[] = ["idle", "listening", "thinking", "speaking", "sleeping"];

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const named = <K extends string>(keys: readonly K[], names: Partial<Record<K, string>> = {}) =>
  Object.fromEntries(keys.map((key) => [key, names[key] ?? capital(key)])) as Record<K, string>;

const DEFAULT_LABELS: ResolvedLabels = {
  groups: {
    preview: { title: "Preview", description: "" },
    body: { title: "Body", description: "" },
    eyes: { title: "Eyes", description: "" },
    face: { title: "Face", description: "" },
    accessories: { title: "Accessories", description: "" },
    working: { title: "Working", description: "" },
    motion: { title: "Motion", description: "" },
  },
  rows: {
    seed: "Seed",
    color: "Color",
    roundness: "Roundness",
    aspect: "Width",
    surface: "Surface",
    medium: "Medium",
    eyes: "Shape",
    eyeSize: "Size",
    eyeSpacing: "Spacing",
    eyeHeight: "Height",
    eyeColor: "Eye color",
    mouth: "Mouth",
    brows: "Brows",
    cheeks: "Cheeks",
    accessories: "Wears",
    accessoryColor: "One color",
    working: "Style",
    sides: "Sides",
    face: "Face",
    personality: "Personality",
    state: "State",
    mood: "Mood",
  },
  options: {
    colors: named(["brand", "accent", "neutral", "custom"] as const),
    surface: named(["glossy", "matte", "flat", "glass"] as const),
    medium: named(MASCOT_MEDIUMS, { lowpoly: "Low poly" }),
    eyes: named(["tile", "pill", "round", "wide", "dot"] as const),
    mouth: named(["none", "smile", "dot", "line"] as const),
    personality: named(["calm", "default", "bouncy"] as const),
    working: named(["none", "cube", "d20"] as const, { d20: "D20" }),
    sides: named(["classic", "tints", "mono"] as const),
    face: named(["3d", "flat"] as const, { "3d": "3D" }),
    state: named(STATES),
    mood: named(MOODS),
    accessories: named(MASCOT_ACCESSORIES, {
      catEars: "Cat ears",
      partyHat: "Party hat",
    }),
  },
  actions: {
    more: "More",
    randomize: "Randomize",
    reset: "Reset",
    copyJson: "Copy JSON",
    copyJsx: "Copy JSX",
    downloadSvg: "Download SVG",
    downloadPng: "Download PNG",
  },
  preview: "Mascot preview",
  seedPlaceholder: "A name or a word",
  colorSwatch: (name) => `Body color: ${name}`,
};

const MascotPanelLabelsContext = createContext<ResolvedLabels>(DEFAULT_LABELS);
const useLabels = () => useContext(MascotPanelLabelsContext);

/* ---- state --------------------------------------------------------------- */

export interface MascotPanelContextValue {
  /** The design being edited. */
  value: MascotDesign;
  /** Changes some of it. */
  set: (patch: Partial<Omit<MascotDesign, "v">>) => void;
  /** Swaps in a whole design (Randomize, Reset, an import). */
  replace: (next: MascotDesign) => void;
  /** The preview's state and mood: tried, never saved. */
  trial: { state: MascotState; mood: MascotMood };
  setTrial: (next: Partial<{ state: MascotState; mood: MascotMood }>) => void;
}

const MascotPanelContext = createContext<MascotPanelContextValue | null>(null);

/** Which options the panel offers: a product's own set of accessories or mediums. */
export interface MascotPanelChoices {
  accessories?: readonly MascotAccessory[];
  mediums?: readonly MascotMedium[];
}

const MascotPanelChoicesContext = createContext<MascotPanelChoices>({});

/** The panel's state, for a custom row inside a MascotPanelRoot. */
export function useMascotPanel(): MascotPanelContextValue {
  const context = useContext(MascotPanelContext);
  if (!context) {
    throw new Error(
      "MascotPanel sections must be rendered inside a <MascotPanel> or <MascotPanelRoot>",
    );
  }
  return context;
}

const NO_CHOICES: MascotPanelChoices = {};

/** The design with defaults filled in, for showing the controls. */
const shown = (value: MascotDesign) => ({ ...MASCOT_DESIGN_DEFAULTS, ...value });

function readStored(key: string | undefined): MascotDesign | undefined {
  if (!key) return undefined;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? parseMascotDesign(raw) : undefined;
  } catch {
    return undefined;
  }
}

export interface MascotPanelRootProps
  extends Omit<React.ComponentProps<typeof Column>, "value" | "onChange" | "defaultValue"> {
  /** The design, controlled. Pair with `onValueChange`. */
  value?: MascotDesign;
  /** The starting design when uncontrolled. */
  defaultValue?: MascotDesign;
  /** Called with the whole next design and the part that changed. */
  onValueChange?: (next: MascotDesign, changed: Partial<MascotDesign>) => void;
  /** Uncontrolled only: remember the design in the browser under this key. */
  storageKey?: string;
  /** Every string the panel shows or announces, over the English defaults. */
  labels?: MascotPanelLabels;
  /** Put each row's label above its control, for a narrow sidebar. */
  stacked?: boolean;
  /** How much room rows, groups and picker tiles take: `m` (default), or `s` for a denser panel. */
  size?: StylePanelSize;
  /**
   * Offer only these accessories or mediums, in this order (a product's own
   * wardrobe, or the mediums a plan includes). Unset, every one.
   */
  choices?: MascotPanelChoices;
}

const Root = function Root({
  ref,
  value,
  defaultValue,
  onValueChange,
  storageKey,
  labels,
  stacked = false,
  size = "m",
  choices,
  className,
  children,
  ...rest
}: MascotPanelRootProps) {
  const controlled = value !== undefined;
  const [own, setOwn] = useState<MascotDesign>(() => defaultValue ?? { v: 1 });
  const [trial, setTrialState] = useState<{ state: MascotState; mood: MascotMood }>({
    state: "idle",
    mood: "neutral",
  });

  // A stored design is read after hydration, so the server render matches.
  useEffect(() => {
    if (controlled) return;
    const stored = readStored(storageKey);
    if (stored) setOwn(stored);
  }, [controlled, storageKey]);

  const current = controlled ? value : own;

  const commit = useCallback(
    (next: MascotDesign, changed: Partial<MascotDesign>) => {
      for (const key of Object.keys(next) as (keyof MascotDesign)[]) {
        if (next[key] === undefined) delete next[key];
      }
      if (!controlled) {
        setOwn(next);
        if (storageKey) {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            // Private mode or a full quota: the design still works for this visit.
          }
        }
      }
      onValueChange?.(next, changed);
    },
    [controlled, storageKey, onValueChange],
  );

  const context = useMemo<MascotPanelContextValue>(
    () => ({
      value: current,
      set: (patch) => commit({ ...current, ...patch, v: 1 }, patch),
      replace: (next) => commit({ ...next, v: 1 }, next),
      trial,
      setTrial: (next) => setTrialState((was) => ({ ...was, ...next })),
    }),
    [current, commit, trial],
  );

  const resolvedLabels = useMemo(() => mergeLabels(DEFAULT_LABELS, labels), [labels]);

  return (
    <MascotPanelContext.Provider value={context}>
      <MascotPanelChoicesContext.Provider value={choices ?? NO_CHOICES}>
        <MascotPanelLabelsContext.Provider value={resolvedLabels}>
          <StylePanelStackedContext.Provider value={stacked}>
            <StylePanelSizeContext.Provider value={size}>
              <Column
                fillWidth
                gap={size === "s" ? "8" : "16"}
                ref={ref}
                className={classNames(size === "s" && styles.small, className)}
                {...rest}
              >
                {children}
              </Column>
            </StylePanelSizeContext.Provider>
          </StylePanelStackedContext.Provider>
        </MascotPanelLabelsContext.Provider>
      </MascotPanelChoicesContext.Provider>
    </MascotPanelContext.Provider>
  );
};

/* ---- controls ------------------------------------------------------------ */

const prefer = <T,>(prop: T | undefined, label: T): T => (prop === undefined ? label : prop);
const show = (rows: Record<string, boolean | undefined> | undefined, key: string) =>
  rows?.[key] !== false;

/** One choice from a set, as segmented buttons named by the row. */
function Choice<T extends string>({
  options,
  names,
  value,
  onChange,
  name,
}: {
  options: readonly T[];
  names: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
  name: string;
}) {
  return (
    <Options
      name={name}
      value={value}
      defaultValue={options[0]}
      onValueChange={(next) => onChange(next as T)}
      buttons={options.map((option) => ({ label: names[option], value: option }))}
    />
  );
}

/** The nearest box that scrolls sideways. */
function scrollParent(node: HTMLElement | null): HTMLElement | null {
  for (let at = node?.parentElement; at; at = at.parentElement) {
    if (at.scrollWidth > at.clientWidth) return at;
  }
  return null;
}

/** A strip of tiles that scrolls sideways, with edge fades and scroll buttons when it overflows. */
function Strip({ children }: { children: ReactNode }) {
  return (
    <Scroller minWidth={0} fitWidth className={styles.strip}>
      {children}
    </Scroller>
  );
}

/**
 * One choice from a set, as tiles that each show the mascot with that option
 * on, so people see what they pick. Takes the row's width, under its label.
 */
function Picker<T extends string>({
  options,
  names,
  value,
  onChange,
  name,
  look,
}: {
  options: readonly T[];
  names: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
  name: string;
  /** The mascot a tile shows for its option. */
  look: (option: T) => Partial<MascotProps>;
}) {
  const tileMascot = useContext(StylePanelSizeContext) === "s" ? 32 : 40;
  const groupName = useGroupName(name);
  const row = useRef<HTMLDivElement>(null);
  // Keep the chosen tile in view as the strip scrolls, without moving the page.
  useEffect(() => {
    const tile = row.current?.querySelector<HTMLElement>(`[aria-checked="true"]`);
    const box = scrollParent(row.current);
    if (!box || !tile || value === undefined) return;
    const view = box.getBoundingClientRect();
    const at = tile.getBoundingClientRect();
    if (at.left < view.left || at.right > view.right) {
      box.scrollLeft += at.left - view.left - (view.width - at.width) / 2;
    }
  }, [value]);
  return (
    <Strip>
      <Flex
        ref={row}
        role="radiogroup"
        {...groupName}
        onKeyDown={radioGroupKeyDown}
        className={styles.picks}
      >
        {options.map((option) => {
          const checked = option === value;
          const choose = () => onChange(option);
          return (
            <Flex
              key={option}
              direction="column"
              horizontal="center"
              gap="4"
              role="radio"
              aria-checked={checked}
              aria-label={names[option]}
              title={names[option]}
              tabIndex={checked ? 0 : -1}
              className={classNames(
                swatchStyles.select,
                styles.pick,
                checked && swatchStyles.selected,
              )}
              onClick={choose}
              onKeyDown={(event) => activateOnKey(event, choose)}
            >
              <Mascot
                {...look(option)}
                size={tileMascot}
                lookAt="center"
                poke={false}
                aria-hidden
              />
              <Text
                variant="label-default-xs"
                onBackground="neutral-medium"
                className={styles.caption}
                aria-hidden
              >
                {names[option]}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Strip>
  );
}

/** A row whose control takes the whole width, under its label. */
function WideRow(props: StyleRowProps) {
  // Line up with the inline rows around it, whose padding is wider.
  const stacked = useContext(StylePanelStackedContext);
  const small = useContext(StylePanelSizeContext) === "s";
  return (
    <StylePanelStackedContext.Provider value>
      <Row paddingX={stacked ? undefined : small ? "16" : "24"} {...props} />
    </StylePanelStackedContext.Provider>
  );
}

/** Mediums that paint the body themselves, so the Surface row has nothing to change. */
const PAINTED_MEDIUMS: ReadonlySet<MascotMedium> = new Set(["fur", "lowpoly", "toon"]);

/** The flat mascot as designed, for a picker's tiles. */
const flatLook = (value: MascotDesign) => mascotDesignProps({ ...value, working: undefined });

/**
 * A number on its range as a whole-row slider: the name inside the track and
 * the value as a percentage at its end. A range around zero fills from zero.
 */
function Amount({
  value,
  range: [min, max],
  onChange,
  name,
}: {
  value: number;
  range: readonly [number, number];
  onChange: (value: number) => void;
  name: string;
}) {
  return (
    <Slider
      variant="row"
      label={name}
      fillWidth
      min={min}
      max={max}
      step={0.01}
      origin={min < 0 && max > 0 ? 0 : undefined}
      value={value}
      formatValue={(amount) => `${Math.round(amount * 100)}%`}
      onValueChange={(next) => onChange(Math.round(next * 100) / 100)}
    />
  );
}

function OnOff({
  checked,
  onChange,
  name,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  name: string;
}) {
  const groupName = useGroupName(name);
  return <Switch checked={checked} onCheckedChange={onChange} {...groupName} />;
}

/** Enter and Space choose a swatch, as they would a native button. */
function activateOnKey(event: KeyboardEvent<HTMLElement>, activate: () => void) {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  activate();
}

const SCHEMES: Scheme[] = ["brand", "accent", "neutral"];
const isScheme = (color: string | undefined): color is Scheme => SCHEMES.includes(color as Scheme);

/** The body color: the theme's three schemes, or a color of your own. */
function ColorRow({ label, ...rest }: StyleRowProps) {
  const { value, set } = useMascotPanel();
  const labels = useLabels();
  const color = shown(value).color;
  const custom = !isScheme(color);
  const [last, setLast] = useState(custom ? color : "#ff7a59");
  const groupName = useGroupName(labels.rows.color);
  const small = useContext(StylePanelSizeContext) === "s";
  const swatch = (key: Scheme | "custom", paint: string) => {
    const checked = key === "custom" ? custom : color === key;
    const choose = () => set({ color: key === "custom" ? last : key });
    return (
      <Flex
        key={key}
        center
        role="radio"
        aria-checked={checked}
        aria-label={labels.colorSwatch(labels.options.colors[key])}
        tabIndex={checked ? 0 : -1}
        className={classNames(swatchStyles.select, checked && swatchStyles.selected)}
        onClick={choose}
        onKeyDown={(event) => activateOnKey(event, choose)}
      >
        <span className={styles.swatch} style={{ background: paint }} />
      </Flex>
    );
  };
  return (
    <Row label={prefer(label, labels.rows.color)} {...rest}>
      <Flex vertical="center" gap="8" wrap>
        <Flex gap="4" role="radiogroup" {...groupName} onKeyDown={radioGroupKeyDown}>
          {SCHEMES.map((scheme) => swatch(scheme, `var(--function-${scheme}-500)`))}
          {swatch(
            "custom",
            custom ? color : "conic-gradient(#ff5a5f, #ffc93c, #3fbf6f, #4d9fff, #7c5cff, #ff5a5f)",
          )}
        </Flex>
        {custom && (
          <Flex width={11 * 16} flex={0}>
            <ColorInput
              id="mascot-panel-color"
              size={small ? "xxs" : "xs"}
              aria-label={labels.options.colors.custom}
              value={/^#[0-9a-f]{6}$/i.test(color) ? color : ""}
              onValueChange={(next) => {
                if (!next) return;
                setLast(next);
                set({ color: next });
              }}
            />
          </Flex>
        )}
      </Flex>
    </Row>
  );
}

/** An optional color: off follows the mascot, on takes a color of its own. */
function OptionalColor({
  value,
  onChange,
  name,
  fallback,
}: {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  name: string;
  fallback: string;
}) {
  const groupName = useGroupName(name);
  const small = useContext(StylePanelSizeContext) === "s";
  const hex = value && /^#[0-9a-f]{6}$/i.test(value) ? value : "";
  // The switch stays at the row's end, where every other on/off row has it,
  // and the field opens to its left on the same line: a compact field, wide
  // enough that the hex and the clear button never meet.
  return (
    <Flex vertical="center" horizontal="end" gap="12" fillWidth>
      {value !== undefined && (
        <Flex width={11 * 16} flex={0}>
          <ColorInput
            id={`mascot-panel-${name.replace(/\W+/g, "-").toLowerCase()}`}
            aria-label={name}
            size={small ? "xxs" : "xs"}
            value={hex}
            onValueChange={(next) => next && onChange(next)}
          />
        </Flex>
      )}
      <Switch
        checked={value !== undefined}
        onCheckedChange={(on) => onChange(on ? (value ?? fallback) : undefined)}
        {...groupName}
      />
    </Flex>
  );
}

/* ---- groups -------------------------------------------------------------- */

/** Which rows a group shows. Omitted keys stay visible. */
export interface MascotPanelVisibility {
  preview?: { section?: boolean; state?: boolean; mood?: boolean; actions?: boolean };
  body?: {
    section?: boolean;
    seed?: boolean;
    color?: boolean;
    roundness?: boolean;
    aspect?: boolean;
    surface?: boolean;
    medium?: boolean;
  };
  eyes?: {
    section?: boolean;
    eyes?: boolean;
    eyeSize?: boolean;
    eyeSpacing?: boolean;
    eyeHeight?: boolean;
    eyeColor?: boolean;
  };
  face?: { section?: boolean; mouth?: boolean; brows?: boolean; cheeks?: boolean };
  accessories?: { section?: boolean; accessories?: boolean; accessoryColor?: boolean };
  working?: { section?: boolean; working?: boolean; sides?: boolean; face?: boolean };
  motion?: { section?: boolean; personality?: boolean };
}

function useHeading(group: GroupKey, { title, description }: StyleGroupProps) {
  const labels = useLabels().groups[group];
  return {
    title: prefer(title, labels.title),
    description: prefer(description, labels.description || false),
  };
}

/**
 * A word (a name, a product) the look grows from: the same word always gives
 * the same mascot, and words like "fox" or "night" steer it. Accessories,
 * medium and how it works stay as they are.
 */
function SeedRow() {
  const { value, replace } = useMascotPanel();
  const labels = useLabels();
  const [seed, setSeed] = useState("");
  return (
    <Row label={labels.rows.seed}>
      <Input
        id={useId()}
        size="xxs"
        aria-label={labels.rows.seed}
        placeholder={labels.seedPlaceholder}
        value={seed}
        onChange={(event) => {
          const next = event.target.value;
          setSeed(next);
          if (next.trim()) replace(parseMascotDesign({ ...value, ...mascotLook(next.trim()) }));
        }}
      />
    </Row>
  );
}

function BodyGroup({
  title,
  description,
  rows,
  ...rest
}: StyleGroupProps & { rows?: MascotPanelVisibility["body"] }) {
  const { value, set } = useMascotPanel();
  const { mediums } = useContext(MascotPanelChoicesContext);
  const labels = useLabels();
  const look = shown(value);
  return (
    <Group {...useHeading("body", { title, description })} {...rest}>
      {show(rows, "seed") && <SeedRow />}
      {show(rows, "color") && <ColorRow />}
      {show(rows, "roundness") && (
        <Row label={false}>
          <Amount
            name={labels.rows.roundness}
            value={look.roundness}
            range={MASCOT_DESIGN_RANGES.roundness}
            onChange={(roundness) => set({ roundness })}
          />
        </Row>
      )}
      {show(rows, "aspect") && (
        <Row label={false}>
          <Amount
            name={labels.rows.aspect}
            value={look.aspect}
            range={MASCOT_DESIGN_RANGES.aspect}
            onChange={(aspect) => set({ aspect })}
          />
        </Row>
      )}
      {show(rows, "medium") && (
        <WideRow label={labels.rows.medium}>
          <Picker
            name={labels.rows.medium}
            options={mediums ?? MASCOT_MEDIUMS}
            names={labels.options.medium}
            value={look.medium ?? "vector"}
            onChange={(medium) => set({ medium: medium === "vector" ? undefined : medium })}
            look={(medium) => ({ ...flatLook(value), medium })}
          />
        </WideRow>
      )}
      {/* Fur, low poly and toon draw their own body, which no surface changes. */}
      {show(rows, "surface") && !PAINTED_MEDIUMS.has(look.medium ?? "vector") && (
        <WideRow label={labels.rows.surface}>
          <Picker
            name={labels.rows.surface}
            options={["glossy", "matte", "flat", "glass"] as const}
            names={labels.options.surface}
            value={look.surface}
            onChange={(surface) => set({ surface })}
            look={(surface) => ({ ...flatLook(value), surface })}
          />
        </WideRow>
      )}
    </Group>
  );
}

function EyesGroup({
  title,
  description,
  rows,
  ...rest
}: StyleGroupProps & { rows?: MascotPanelVisibility["eyes"] }) {
  const { value, set } = useMascotPanel();
  const labels = useLabels();
  const look = shown(value);
  const shape: EyeShape = typeof look.eyes === "string" ? look.eyes : "tile";
  return (
    <Group {...useHeading("eyes", { title, description })} {...rest}>
      {show(rows, "eyes") && (
        <WideRow label={labels.rows.eyes}>
          <Picker
            name={labels.rows.eyes}
            options={["tile", "pill", "round", "wide", "dot"] as const}
            names={labels.options.eyes}
            value={shape}
            onChange={(eyes) => set({ eyes })}
            look={(eyes) => ({ ...flatLook(value), eyes })}
          />
        </WideRow>
      )}
      {(
        [
          ["eyeSize", look.eyeSize],
          ["eyeSpacing", look.eyeSpacing],
          ["eyeHeight", look.eyeHeight],
        ] as const
      ).map(
        ([key, amount]) =>
          show(rows, key) && (
            <Row key={key} label={false}>
              <Amount
                name={labels.rows[key]}
                value={amount}
                range={MASCOT_DESIGN_RANGES[key]}
                onChange={(next) => set({ [key]: next })}
              />
            </Row>
          ),
      )}
      {show(rows, "eyeColor") && (
        <Row label={labels.rows.eyeColor}>
          <OptionalColor
            name={labels.rows.eyeColor}
            value={value.eyeColor}
            fallback="#1b1e24"
            onChange={(eyeColor) => set({ eyeColor })}
          />
        </Row>
      )}
    </Group>
  );
}

function FaceGroup({
  title,
  description,
  rows,
  ...rest
}: StyleGroupProps & { rows?: MascotPanelVisibility["face"] }) {
  const { value, set } = useMascotPanel();
  const labels = useLabels();
  const look = shown(value);
  return (
    <Group {...useHeading("face", { title, description })} {...rest}>
      {show(rows, "mouth") && (
        <WideRow label={labels.rows.mouth}>
          <Picker
            name={labels.rows.mouth}
            options={["none", "smile", "dot", "line"] as const}
            names={labels.options.mouth}
            value={look.mouth}
            onChange={(mouth) => set({ mouth })}
            look={(mouth) => ({ ...flatLook(value), mouth })}
          />
        </WideRow>
      )}
      {show(rows, "brows") && (
        <Row label={labels.rows.brows}>
          <OnOff
            name={labels.rows.brows}
            checked={look.brows}
            onChange={(brows) => set({ brows })}
          />
        </Row>
      )}
      {show(rows, "cheeks") && (
        <Row label={labels.rows.cheeks}>
          <OnOff
            name={labels.rows.cheeks}
            checked={look.cheeks}
            onChange={(cheeks) => set({ cheeks })}
          />
        </Row>
      )}
    </Group>
  );
}

/** Each accessory as a tile with a small mascot wearing it; several can be on. */
function AccessoryTiles() {
  const { value, set } = useMascotPanel();
  const { accessories } = useContext(MascotPanelChoicesContext);
  const labels = useLabels();
  const worn = value.accessory ?? [];
  const tileMascot = useContext(StylePanelSizeContext) === "s" ? 32 : 40;
  const groupName = useGroupName(labels.rows.accessories);
  const look = mascotDesignProps({ ...value, working: undefined, accessory: undefined });
  return (
    <Strip>
      <Flex gap="4" role="group" {...groupName} className={classNames(styles.picks, styles.tiles)}>
        {(accessories ?? MASCOT_ACCESSORIES).map((name) => {
          const on = worn.includes(name);
          return (
            <ToggleButton
              key={name}
              selected={on}
              aria-pressed={on}
              aria-label={labels.options.accessories[name]}
              title={labels.options.accessories[name]}
              variant="ghost"
              className={styles.tile}
              onClick={() =>
                set({
                  accessory: on
                    ? worn.filter((item) => item !== name)
                    : MASCOT_ACCESSORIES.filter((item) => item === name || worn.includes(item)),
                })
              }
            >
              <Mascot
                {...look}
                accessory={name}
                accessoryColor={value.accessoryColor}
                size={tileMascot}
                lookAt="center"
                poke={false}
                aria-hidden
              />
            </ToggleButton>
          );
        })}
      </Flex>
    </Strip>
  );
}

function AccessoriesGroup({
  title,
  description,
  rows,
  ...rest
}: StyleGroupProps & { rows?: MascotPanelVisibility["accessories"] }) {
  const { value, set } = useMascotPanel();
  const labels = useLabels();
  return (
    <Group {...useHeading("accessories", { title, description })} {...rest}>
      {show(rows, "accessories") && (
        <WideRow label={labels.rows.accessories}>
          <AccessoryTiles />
        </WideRow>
      )}
      {show(rows, "accessoryColor") && (
        <Row label={labels.rows.accessoryColor}>
          <OptionalColor
            name={labels.rows.accessoryColor}
            // One colour for every piece; per-piece colours (from Brand Kit) show as unset.
            value={typeof value.accessoryColor === "string" ? value.accessoryColor : undefined}
            fallback="#ffc93c"
            onChange={(accessoryColor) => set({ accessoryColor })}
          />
        </Row>
      )}
    </Group>
  );
}

function WorkingGroup({
  title,
  description,
  rows,
  ...rest
}: StyleGroupProps & { rows?: MascotPanelVisibility["working"] }) {
  const { value, set } = useMascotPanel();
  const labels = useLabels();
  const working = value.working ?? "none";
  const sides = typeof value.sides === "string" ? value.sides : "classic";
  return (
    <Group {...useHeading("working", { title, description })} {...rest}>
      {show(rows, "working") && (
        <Row label={labels.rows.working}>
          <Choice
            name={labels.rows.working}
            options={["none", "cube", "d20"] as const}
            names={labels.options.working}
            value={working}
            onChange={(next) => set({ working: next === "none" ? undefined : next })}
          />
        </Row>
      )}
      {working !== "none" && show(rows, "sides") && (
        <Row label={labels.rows.sides}>
          <Choice
            name={labels.rows.sides}
            options={["classic", "tints", "mono"] as const}
            names={labels.options.sides}
            value={sides}
            onChange={(next) => set({ sides: next })}
          />
        </Row>
      )}
      {working !== "none" && show(rows, "face") && (
        <Row label={labels.rows.face}>
          <Choice
            name={labels.rows.face}
            options={["3d", "flat"] as const}
            names={labels.options.face}
            value={value.face ?? "3d"}
            onChange={(face) => set({ face })}
          />
        </Row>
      )}
    </Group>
  );
}

function MotionGroup({
  title,
  description,
  rows,
  ...rest
}: StyleGroupProps & { rows?: MascotPanelVisibility["motion"] }) {
  const { value, set } = useMascotPanel();
  const labels = useLabels();
  return (
    <Group {...useHeading("motion", { title, description })} {...rest}>
      {show(rows, "personality") && (
        <Row label={labels.rows.personality}>
          <Choice
            name={labels.rows.personality}
            options={["calm", "default", "bouncy"] as const}
            names={labels.options.personality}
            value={shown(value).personality}
            onChange={(personality) => set({ personality })}
          />
        </Row>
      )}
    </Group>
  );
}

/* ---- preview and actions ------------------------------------------------- */

const ACCESSORY_CHANCE = 0.45;

/** A whole new look, keeping how it works. */
export function randomMascotDesign(keep?: Pick<MascotDesign, "working" | "sides" | "face">) {
  const look = mascotLook(Math.random().toString(36).slice(2));
  const accessory =
    Math.random() < ACCESSORY_CHANCE
      ? [MASCOT_ACCESSORIES[Math.floor(Math.random() * MASCOT_ACCESSORIES.length)]]
      : undefined;
  return parseMascotDesign({ ...look, accessory, ...keep });
}

export interface MascotPanelActionsProps
  extends Omit<React.ComponentProps<typeof Flex>, "children"> {
  /**
   * More menu items after the free ones: a product's own, or Pro ones such as
   * animated emotes. Pass core `Option`s; each can read the design with
   * `useMascotPanel()`.
   */
  exports?: ReactNode;
  /** The file name downloads start with. */
  filename?: string;
}

/**
 * The preview's "more" menu: Randomize, Reset, and the free exports, the
 * design as JSON or JSX and the flat mascot as an SVG or PNG file.
 */
function Actions({ exports, filename = "mascot", ...rest }: MascotPanelActionsProps) {
  const { value, replace } = useMascotPanel();
  const labels = useLabels();
  // The files are drawn from a still, flat mascot kept out of sight, so they
  // are the same whatever the preview is doing, cube and d20 included.
  const still = useRef<HTMLDivElement>(null);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // No clipboard (an insecure page, a denied permission): nothing to undo.
    }
  };

  const svgText = () => {
    const svg = still.current?.querySelector("svg");
    return svg ? standaloneSvg(svg) : null;
  };

  const item = (key: string, label: string, icon: IconName, run: () => void) => (
    <Option
      key={key}
      value={key}
      label={label}
      prefix={<Icon name={icon} size="xs" onBackground="neutral-weak" />}
      onClick={run}
    />
  );

  return (
    <Flex {...rest}>
      <Dropdown
        placement="bottom-end"
        minWidth={12}
        trigger={
          <IconButton
            icon="moreHorizontal"
            variant="tertiary"
            size="m"
            tooltip={labels.actions.more}
            aria-label={labels.actions.more}
          />
        }
      >
        <Column padding="4" gap="2">
          {item("randomize", labels.actions.randomize, "sparkle", () =>
            replace(randomMascotDesign(value)),
          )}
          {item("reset", labels.actions.reset, "refresh", () => replace({ v: 1 }))}
          <Line marginY="4" />
          {item("json", labels.actions.copyJson, "copy", () => copy(designJson(value)))}
          {item("jsx", labels.actions.copyJsx, "code", () => copy(designJsx(value)))}
          {item("svg", labels.actions.downloadSvg, "download", () => {
            const text = svgText();
            if (text) download(text, `${filename}.svg`, "image/svg+xml");
          })}
          {item("png", labels.actions.downloadPng, "download", async () => {
            const text = svgText();
            if (text) download(await svgToPng(text), `${filename}.png`);
          })}
          {exports}
        </Column>
      </Dropdown>
      <div ref={still} className={styles.still} aria-hidden>
        <Mascot
          {...mascotDesignProps({ ...value, working: undefined })}
          size="xl"
          lookAt="center"
          poke={false}
          effects={false}
        />
      </div>
    </Flex>
  );
}

function Preview({
  title,
  description,
  rows,
  exports,
  ...rest
}: StyleGroupProps & {
  rows?: MascotPanelVisibility["preview"];
  /** More menu items, after the free ones. */
  exports?: ReactNode;
}) {
  const { value, trial, setTrial } = useMascotPanel();
  const labels = useLabels();
  const heading = useHeading("preview", { title, description });
  const small = useContext(StylePanelSizeContext) === "s";
  // State and mood hold many options: they get the row's width, under their label.
  return (
    <StylePanelStackedContext.Provider value>
      <Group {...heading} {...rest}>
        <Flex fillWidth center paddingY={small ? "16" : "32"} className={styles.stage}>
          {show(rows, "actions") && <Actions className={styles.corner} exports={exports} />}
          <Mascot
            {...mascotDesignProps(value)}
            state={trial.state}
            mood={trial.mood}
            size={small ? "l" : "xl"}
            aria-label={labels.preview}
          />
        </Flex>
        {show(rows, "state") && (
          <Row label={labels.rows.state}>
            <Picker
              name={labels.rows.state}
              options={STATES}
              names={labels.options.state}
              value={trial.state}
              onChange={(state) => setTrial({ state })}
              look={(state) => ({ ...flatLook(value), state })}
            />
          </Row>
        )}
        {show(rows, "mood") && (
          <Row label={labels.rows.mood}>
            <Picker
              name={labels.rows.mood}
              options={MOODS}
              names={labels.options.mood}
              value={trial.mood}
              onChange={(mood) => setTrial({ mood })}
              look={(mood) => ({ ...flatLook(value), mood })}
            />
          </Row>
        )}
      </Group>
    </StylePanelStackedContext.Provider>
  );
}

/** Use the panel's labels in a custom row. */
export const useMascotPanelLabels = useLabels;

export {
  AccessoriesGroup as MascotPanelAccessories,
  Actions as MascotPanelActions,
  BodyGroup as MascotPanelBody,
  ColorRow as MascotPanelColor,
  EyesGroup as MascotPanelEyes,
  FaceGroup as MascotPanelFace,
  MotionGroup as MascotPanelMotion,
  Preview as MascotPanelPreview,
  Root as MascotPanelRoot,
  WorkingGroup as MascotPanelWorking,
};
