"use client";

import type { ComponentProps, ReactNode } from "react";
import { lazy, Suspense, useEffect, useId, useState } from "react";
import { Accordion } from "../../components/Accordion.js";
import { Avatar } from "../../components/Avatar.js";
import { AvatarGroup } from "../../components/AvatarGroup.js";
import { Button } from "../../components/Button.js";
import { Card } from "../../components/Card.js";
import { Checkbox } from "../../components/Checkbox.js";
import { Column } from "../../components/Column.js";
import { EmptyState } from "../../components/EmptyState.js";
import { Feedback } from "../../components/Feedback.js";
import { Grid } from "../../components/Grid.js";
import { Heading } from "../../components/Heading.js";
import { Icon } from "../../components/Icon.js";
import { IconButton } from "../../components/IconButton.js";
import { InlineCode } from "../../components/InlineCode.js";
import { Input } from "../../components/Input.js";
import { Kbd } from "../../components/Kbd.js";
import { Line } from "../../components/Line.js";
import { Logo } from "../../components/Logo.js";
import { Media } from "../../components/Media.js";
import { NumberInput } from "../../components/NumberInput.js";
import { ProgressBar } from "../../components/ProgressBar.js";
import { RadioGroup } from "../../components/RadioGroup.js";
import { Row } from "../../components/Row.js";
import { SegmentedControl } from "../../components/SegmentedControl.js";
import { Select } from "../../components/Select.js";
import { Skeleton } from "../../components/Skeleton.js";
import { Slider } from "../../components/Slider.js";
import { SmartLink } from "../../components/SmartLink.js";
import { Spinner } from "../../components/Spinner.js";
import { StatTile, StatTiles } from "../../components/StatTile.js";
import { StatusIndicator } from "../../components/StatusIndicator.js";
import { StyleScope } from "../../components/StyleScope.js";
import { Switch } from "../../components/Switch.js";
import { Table } from "../../components/Table.js";
import { Tag } from "../../components/Tag.js";
import { Text } from "../../components/Text.js";
import { Textarea } from "../../components/Textarea.js";
import { Timeline } from "../../components/Timeline.js";
import { User } from "../../components/User.js";
import { ChatMessage } from "../chat/ChatMessage.js";
import { TypingIndicator } from "../chat/TypingIndicator.js";
import { Sparkline } from "../data/Sparkline.js";

/**
 * What a protocol adapter hands a view: props already checked against the
 * catalog, the rendered children, and the two ways back to the agent's
 * state. A view never sees raw agent JSON.
 */
export interface CatalogViewProps {
  /** Props that passed `sanitizeProps`; only data the catalog allows. */
  props: Record<string, unknown>;
  children?: ReactNode;
  /** Fires a named event (`press`, `change`, `select`); a no-op when nothing is bound to it. */
  emit: (event: string) => void;
  /** Whether anything listens to the event, so a Card is pressable only when it does something. */
  bound: (event: string) => boolean;
  /** Writes the component's bound prop back to the agent's state, when it is bound. */
  setValue?: (value: unknown) => void;
}

export type CatalogView = (props: CatalogViewProps) => ReactNode;

/** Loose prop bags: the catalog has already narrowed every value. */
// biome-ignore lint/suspicious/noExplicitAny: values are checked against the catalog's schema before they get here
type Loose = any;

const text = (props: Record<string, unknown>, key = "text") =>
  typeof props[key] === "string" ? (props[key] as string) : undefined;

/**
 * Local state for a bound value: shows edits at once, writes them back
 * through `setValue`, and follows the agent when it changes the value.
 */
function useBound<T>(value: T, { setValue, emit }: Pick<CatalogViewProps, "setValue" | "emit">) {
  const [local, setLocal] = useState<T>(value);
  useEffect(() => setLocal(value), [value]);
  const change = (next: T) => {
    setLocal(next);
    setValue?.(next);
    emit("change");
  };
  return [local, change] as const;
}

const press = ({ emit, bound }: CatalogViewProps) =>
  bound("press") ? () => emit("press") : undefined;

function StyleScopeView({ props, children }: CatalogViewProps) {
  const { theme, brandSeed, accentSeed, brand, accent, neutral, border, surface, solid } =
    props as Loose;
  const config: ComponentProps<typeof StyleScope>["config"] = {
    ...(theme ? { theme } : {}),
    ...(brandSeed ? { brand: "custom", brandSeed } : brand ? { brand } : {}),
    ...(accentSeed ? { accent: "custom", accentSeed } : accent ? { accent } : {}),
    ...(neutral ? { neutral } : {}),
    ...(border ? { border } : {}),
    ...(surface ? { surface } : {}),
    ...(solid ? { solid } : {}),
  };
  return (
    <StyleScope config={config} direction="column" fillWidth background="page">
      {children}
    </StyleScope>
  );
}

function InputView(view: CatalogViewProps) {
  const id = useId();
  const { value, ...rest } = view.props as Loose;
  const [local, change] = useBound<string>(value ?? "", view);
  return <Input id={id} {...rest} value={local} onValueChange={(next: string) => change(next)} />;
}

function TextareaView(view: CatalogViewProps) {
  const id = useId();
  const { value, ...rest } = view.props as Loose;
  const [local, change] = useBound<string>(value ?? "", view);
  return (
    <Textarea id={id} {...rest} value={local} onValueChange={(next: string) => change(next)} />
  );
}

function NumberInputView(view: CatalogViewProps) {
  const id = useId();
  const { value, ...rest } = view.props as Loose;
  const [local, change] = useBound<number | undefined>(value, view);
  return (
    <NumberInput id={id} {...rest} value={local} onValueChange={(next: number) => change(next)} />
  );
}

function SelectView(view: CatalogViewProps) {
  const id = useId();
  const { value, ...rest } = view.props as Loose;
  const [local, change] = useBound<string | undefined>(value, view);
  return (
    <Select
      id={id}
      {...rest}
      value={local}
      onValueChange={(next: string | string[]) => change(Array.isArray(next) ? next[0] : next)}
    />
  );
}

function CheckboxView(view: CatalogViewProps) {
  const { checked, ...rest } = view.props as Loose;
  const [local, change] = useBound<boolean>(checked ?? false, view);
  return <Checkbox {...rest} checked={local} onCheckedChange={(next: boolean) => change(next)} />;
}

function SwitchView(view: CatalogViewProps) {
  const { checked, ...rest } = view.props as Loose;
  const [local, change] = useBound<boolean>(checked ?? false, view);
  return <Switch {...rest} checked={local} onCheckedChange={(next: boolean) => change(next)} />;
}

function SliderView(view: CatalogViewProps) {
  const { value, ...rest } = view.props as Loose;
  const [local, change] = useBound<number>(value ?? rest.min ?? 0, view);
  return <Slider {...rest} value={local} onValueChange={(next: number) => change(next)} />;
}

function RadioGroupView(view: CatalogViewProps) {
  const name = useId();
  const { value, ...rest } = view.props as Loose;
  const [local, change] = useBound<string | undefined>(value, view);
  return (
    <RadioGroup
      name={name}
      {...rest}
      value={local}
      onValueChange={(next: string) => change(next)}
    />
  );
}

function SegmentedControlView(view: CatalogViewProps) {
  const { value, buttons, ...rest } = view.props as Loose;
  const [local, change] = useBound<string | undefined>(value ?? buttons?.[0]?.value, view);
  return (
    <SegmentedControl
      {...rest}
      buttons={buttons}
      value={local}
      onValueChange={(next: string) => change(next)}
    />
  );
}

/**
 * Views that live in an entry of their own because they need an optional peer
 * (the map needs maplibre-gl). Importing that entry registers them here.
 */
const registered: Record<string, CatalogView> = {};

/** Adds views to the catalog's renderers; `registerCatalogMap()` calls it. */
export function registerCatalogViews(views: Record<string, CatalogView>) {
  Object.assign(registered, views);
}

function RegisteredView({ name, view }: { name: string; view: CatalogViewProps }) {
  const View = registered[name];
  if (View) return <>{View(view)}</>;
  return (
    <Feedback
      tone="warning"
      title={`${name} is not available`}
      description="Install maplibre-gl and call registerCatalogMap() from @once-ui-system/core/catalog/map."
    />
  );
}

/**
 * Charts and the mascot load the first time a surface places one, so
 * a surface of forms and tables does not ship a chart engine.
 */
const heavy = (name: keyof typeof import("./views.lazy.js"), height = 160) => {
  const Lazy = lazy(() => import("./views.lazy.js").then((module) => ({ default: module[name] })));
  return (view: CatalogViewProps) => (
    <Suspense fallback={<Skeleton shape="block" fillWidth minHeight={height} />}>
      <Lazy {...view} />
    </Suspense>
  );
};

/**
 * The Once UI component behind each catalog entry. Every view takes checked
 * props, so spreading them passes only what the catalog allows.
 */
export const catalogViews: Record<string, CatalogView> = {
  StyleScope: (view) => <StyleScopeView {...view} />,

  Column: ({ props, children }) => <Column {...(props as Loose)}>{children}</Column>,
  Row: ({ props, children }) => <Row {...(props as Loose)}>{children}</Row>,
  Grid: ({ props, children }) => <Grid {...(props as Loose)}>{children}</Grid>,
  Card: (view) => (
    <Card {...(view.props as Loose)} onClick={press(view)}>
      {view.children}
    </Card>
  ),
  Line: ({ props }) => <Line {...(props as Loose)} />,
  Accordion: ({ props, children }) => <Accordion {...(props as Loose)}>{children}</Accordion>,

  Heading: ({ props }) => {
    const { text: _text, ...rest } = props as Loose;
    return <Heading {...rest}>{text(props)}</Heading>;
  },
  Text: ({ props }) => {
    const { text: _text, ...rest } = props as Loose;
    return <Text {...rest}>{text(props)}</Text>;
  },
  InlineCode: ({ props }) => <InlineCode>{text(props)}</InlineCode>,
  Kbd: ({ props }) => <Kbd {...(props as Loose)} />,
  SmartLink: ({ props }) => {
    const { text: _text, ...rest } = props as Loose;
    return <SmartLink {...rest}>{text(props)}</SmartLink>;
  },

  Button: (view) => (
    <Button type="button" {...(view.props as Loose)} onClick={() => view.emit("press")} />
  ),
  IconButton: (view) => {
    // The catalog requires a tooltip: it is the button's only name.
    const { tooltip, ...rest } = view.props as Loose;
    return (
      <IconButton type="button" {...rest} tooltip={tooltip} onClick={() => view.emit("press")} />
    );
  },

  Tag: ({ props }) => <Tag {...(props as Loose)} />,
  StatusIndicator: ({ props }) => <StatusIndicator {...(props as Loose)} />,
  Spinner: ({ props }) => <Spinner {...(props as Loose)} />,
  Skeleton: ({ props }) => <Skeleton {...(props as Loose)} />,
  ProgressBar: ({ props }) => <ProgressBar {...(props as Loose)} />,
  Feedback: ({ props }) => <Feedback {...(props as Loose)} />,
  EmptyState: ({ props, children }) => (
    <EmptyState
      {...(props as Loose)}
      action={children ? <Row gap="8">{children}</Row> : undefined}
    />
  ),

  Avatar: ({ props }) => <Avatar {...(props as Loose)} />,
  AvatarGroup: ({ props }) => <AvatarGroup {...(props as Loose)} />,
  User: ({ props }) => {
    const { avatar, ...rest } = props as Loose;
    return <User {...rest} avatarProps={avatar} />;
  },
  Logo: ({ props }) => <Logo {...(props as Loose)} />,
  Icon: ({ props }) => <Icon {...(props as Loose)} />,
  Mascot: heavy("MascotView", 64),
  Media: ({ props }) => <Media {...(props as Loose)} />,

  Input: (view) => <InputView {...view} />,
  Textarea: (view) => <TextareaView {...view} />,
  NumberInput: (view) => <NumberInputView {...view} />,
  Select: (view) => <SelectView {...view} />,
  Checkbox: (view) => <CheckboxView {...view} />,
  Switch: (view) => <SwitchView {...view} />,
  Slider: (view) => <SliderView {...view} />,
  RadioGroup: (view) => <RadioGroupView {...view} />,
  SegmentedControl: (view) => <SegmentedControlView {...view} />,

  Table: ({ props }) => {
    const { emptyTitle, ...rest } = props as Loose;
    return (
      <Table
        {...rest}
        emptyState={
          emptyTitle ? <EmptyState icon="inbox" title={emptyTitle} size="s" /> : undefined
        }
      />
    );
  },
  StatTile: ({ props }) => <StatTile {...(props as Loose)} />,
  StatTiles: ({ props, children }) => <StatTiles {...(props as Loose)}>{children}</StatTiles>,
  LineChart: heavy("LineChartView"),
  BarChart: heavy("BarChartView"),
  PieChart: heavy("PieChartView"),
  BreakdownList: heavy("BreakdownListView"),
  Sparkline: ({ props }) => <Sparkline {...(props as Loose)} />,
  Timeline: ({ props }) => <Timeline {...(props as Loose)} />,

  Map: (view) => <RegisteredView name="Map" view={view} />,
  MapMarkers: (view) => <RegisteredView name="MapMarkers" view={view} />,

  ChatMessage: ({ props, children }) => {
    const { text: body, time, ...rest } = props as Loose;
    const date =
      typeof time === "string" && !Number.isNaN(Date.parse(time)) ? new Date(time) : undefined;
    return (
      <ChatMessage {...rest} time={date}>
        {body}
        {children}
      </ChatMessage>
    );
  },
  TypingIndicator: ({ props }) => <TypingIndicator {...(props as Loose)} />,
};
