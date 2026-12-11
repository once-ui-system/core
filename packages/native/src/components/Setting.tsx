import type { ReactNode } from "react";
import { View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { ControlFillContext, ControlLabelContext, ControlRadiusContext } from "./ControlContext";
import { Column, type FlexProps, Row } from "./Flex";
import { InfoTip } from "./InfoTip";
import type { Length } from "./spacing";
import { Text } from "./Text";

/** A label's plain text, the name a screen reader gives the row's control. */
const textOf = (node: ReactNode) =>
  typeof node === "string" || typeof node === "number" ? String(node) : undefined;

function Label({
  label,
  info,
  strong = false,
}: {
  label?: ReactNode;
  info?: ReactNode;
  strong?: boolean;
}) {
  if (!label && !info) return null;
  return (
    <Row vertical="center" gap="8">
      {label !== undefined &&
        (textOf(label) !== undefined ? (
          <Text textVariant={strong ? "label-strong-m" : "label-default-s"}>{label}</Text>
        ) : (
          label
        ))}
      {info && <InfoTip>{info}</InfoTip>}
    </Row>
  );
}

interface SettingRowProps extends Omit<FlexProps, "children"> {
  label?: ReactNode;
  description?: ReactNode;
  /** An explainer behind an info icon beside the label; a tap opens it. */
  info?: ReactNode;
  /**
   * Cap on the trailing control area, so the label keeps its room: a number
   * of points (`224`), or a `Length`. Default `"14rem"`.
   */
  controlWidth?: number | Length;
  /** The control. */
  children?: ReactNode;
  /**
   * `"pill"`: a filled, fully rounded row with a larger label and no border,
   * so selects, switches and sliders stack into one settings panel (a Column
   * with `gap="8"`). The controls inside round with it.
   */
  variant?: "default" | "pill";
}

function SettingRow({
  label,
  description,
  info,
  controlWidth = "14rem",
  variant = "default",
  children,
  ...flex
}: SettingRowProps) {
  const theme = useTheme();
  const hasLabel = Boolean(label || description);
  const pill = variant === "pill";
  return (
    <Row
      fillWidth
      padding="8"
      gap="12"
      vertical="center"
      horizontal="between"
      radius={pill ? "full" : "l"}
      border={pill ? undefined : true}
      background={pill ? "neutral-alpha-weak" : undefined}
      minHeight={pill ? "48" : undefined}
      paddingLeft={pill ? "12" : undefined}
      paddingRight={pill ? "12" : undefined}
      wrap
      {...flex}
    >
      {hasLabel && (
        <Column gap="4" paddingLeft="8" paddingRight="4" paddingY="4" style={{ flexShrink: 1 }}>
          <Label label={label} info={info} strong={pill} />
          {description && (
            <Text textVariant="label-default-xs" onBackground="neutral-weak">
              {description}
            </Text>
          )}
        </Column>
      )}
      {/* With a label the control area is capped and keeps to the trailing
          edge; with none, the control owns the row. It grows into that cap so
          a control that fills its parent (Slider, Input) has width to fill. */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: theme.space("8"),
          flexGrow: 1,
          flexShrink: 1,
          marginLeft: "auto",
          minWidth: 0,
          maxWidth: hasLabel ? theme.space(controlWidth) : undefined,
        }}
      >
        <ControlLabelContext.Provider value={textOf(label)}>
          <ControlRadiusContext.Provider value={pill ? "full" : undefined}>
            <ControlFillContext.Provider value>{children}</ControlFillContext.Provider>
          </ControlRadiusContext.Provider>
        </ControlLabelContext.Provider>
      </View>
    </Row>
  );
}

interface SettingGroupProps extends Omit<FlexProps, "children"> {
  label?: ReactNode;
  description?: ReactNode;
  info?: ReactNode;
  /** The header control, usually the switch or select that gates the body. */
  control?: ReactNode;
  /** Show the nested body. */
  open?: boolean;
  /** The sub-settings, shown inside the same box while `open`. */
  children?: ReactNode;
}

function SettingGroup({
  label,
  description,
  info,
  control,
  open,
  children,
  ...flex
}: SettingGroupProps) {
  return (
    <Column fillWidth radius="l" background="surface" border overflow="hidden" {...flex}>
      <Row fillWidth padding="8" gap="12" vertical="center" horizontal="between" wrap>
        <Column gap="4" paddingLeft="8" paddingY="4" style={{ flexShrink: 1 }}>
          <Label label={label} info={info} />
          {description && (
            <Text textVariant="label-default-xs" onBackground="neutral-weak">
              {description}
            </Text>
          )}
        </Column>
        {control && (
          <Row horizontal="end" vertical="center" gap="8" style={{ marginLeft: "auto" }}>
            <ControlLabelContext.Provider value={textOf(label)}>
              {control}
            </ControlLabelContext.Provider>
          </Row>
        )}
      </Row>
      {open && children && (
        <Column fillWidth gap="8" padding="8" borderTop>
          {children}
        </Column>
      )}
    </Column>
  );
}

interface SettingAxesProps extends Omit<FlexProps, "children"> {
  label?: ReactNode;
  info?: ReactNode;
  /** One entry per axis: a short axis name and its control. */
  axes: { label: ReactNode; control: ReactNode }[];
  /** Width each axis holds before the row wraps. Default `"13rem"`. */
  axisWidth?: number | Length;
}

function SettingAxes({ label, info, axes, axisWidth = "13rem", ...flex }: SettingAxesProps) {
  const theme = useTheme();
  const name = textOf(label);
  return (
    <Column fillWidth padding="8" gap="8" radius="l" border {...flex}>
      <Row paddingLeft="8" paddingTop="4">
        <Label label={label} info={info} />
      </Row>
      <Row fillWidth gap="12" wrap>
        {axes.map((axis, index) => {
          const axisName = textOf(axis.label);
          return (
            <Row
              // biome-ignore lint/suspicious/noArrayIndexKey: axes are fixed and ordered.
              key={index}
              flex={1}
              vertical="center"
              gap="8"
              paddingLeft="8"
              style={{ minWidth: theme.space(axisWidth) }}
            >
              <Text textVariant="label-default-xs" onBackground="neutral-weak" numberOfLines={1}>
                {axis.label}
              </Text>
              <View style={{ flex: 1 }}>
                <ControlLabelContext.Provider
                  value={name && axisName ? `${name} ${axisName}` : (axisName ?? name)}
                >
                  {axis.control}
                </ControlLabelContext.Provider>
              </View>
            </Row>
          );
        })}
      </Row>
    </Column>
  );
}

/**
 * Core's `Setting`: one settings row, in three shapes.
 *
 * - a label and one control, the control as `children` (the default), with
 *   `variant="pill"` for a filled, rounded row;
 * - with `axes`, one row carrying the axes of a single property: "Tilt" as X
 *   and Y side by side;
 * - with `control` (and `open`), a group: the header control gates the
 *   sub-settings, which are the `children`, shown inside the same box.
 *
 * A text label names the control for screen readers, so a `Switch` or
 * `Slider` in the row needs no `aria-label` of its own.
 */
export type SettingProps =
  | (SettingRowProps & { axes?: undefined; control?: undefined; open?: undefined })
  | (SettingAxesProps & { control?: undefined; open?: undefined; children?: undefined })
  | (SettingGroupProps & { axes?: undefined; control: ReactNode })
  | (SettingGroupProps & { axes?: undefined; open: boolean });

export function Setting(props: SettingProps) {
  if (props.axes !== undefined) return <SettingAxes {...(props as SettingAxesProps)} />;
  if (props.control !== undefined || props.open !== undefined)
    return <SettingGroup {...(props as SettingGroupProps)} />;
  return <SettingRow {...(props as SettingRowProps)} />;
}
