import React from "react";
import type { LeafPropsOf } from "../interfaces.js";
import { StyleProps } from "../interfaces.js";
import { CountUp } from "../internal/CountUp.js";
import classNames from "../utils/cx.js";
import { Column } from "./Column.js";
import { Flex } from "./Flex.js";
import { Row } from "./Row.js";
import { Text } from "./Text.js";

interface ProgressBarProps extends LeafPropsOf<"div"> {
  value: number;
  min?: number;
  max?: number;
  showLabel?: boolean;
  labelPosition?: "top" | "bottom" | "left" | "right";
  barBackground?: StyleProps["solid"];
  /** Track thickness: `s` 4px for a thin line in a row or a card, `m` 8px (the default). */
  size?: "s" | "m";
}

const ProgressBar = ({
  ref,
  value,
  min = 0,
  max = 100,
  showLabel = true,
  labelPosition = "bottom",
  barBackground = "brand-strong",
  size = "m",
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: ProgressBarProps) => {
  const percent = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const isHorizontal = labelPosition === "left" || labelPosition === "right";

  const bar = (
    <Flex
      background="neutral-medium"
      border
      fillWidth
      radius="full"
      overflow="hidden"
      height={size === "s" ? "4" : "8"}
      role="progressbar"
      // A progressbar needs a name (axe: aria-progressbar-name). The label
      // props land here rather than on the wrapper that has no role.
      aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? "Progress")}
      aria-labelledby={ariaLabelledBy}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
    >
      <Flex
        style={{ width: `${percent}%`, transition: "width 1000ms ease-in-out" }}
        fillHeight
        solid={barBackground}
        radius="full"
      />
    </Flex>
  );

  const labelEl = showLabel ? (
    <Text align={isHorizontal ? undefined : "center"}>
      <CountUp value={value} duration={1000} easing="ease-in-out" />%
    </Text>
  ) : null;

  if (isHorizontal) {
    return (
      <Row
        gap="16"
        fillWidth
        vertical="center"
        ref={ref}
        style={style}
        className={classNames(className)}
        {...rest}
      >
        {labelPosition === "left" && labelEl}
        {bar}
        {labelPosition === "right" && labelEl}
      </Row>
    );
  }

  return (
    <Column
      horizontal="center"
      gap="16"
      fillWidth
      ref={ref}
      style={style}
      className={classNames(className)}
      {...rest}
    >
      {labelPosition === "top" && labelEl}
      {bar}
      {labelPosition === "bottom" && labelEl}
    </Column>
  );
};

ProgressBar.displayName = "ProgressBar";

export { ProgressBar };
