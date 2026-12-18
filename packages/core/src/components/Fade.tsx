import React, { ReactNode } from "react";
import { ColorScheme, ColorWeight, CSSUnit, SpacingToken } from "../types.js";
import classNames from "../utils/cx.js";
import { cssLength } from "../utils/layoutClasses.js";
import styles from "./Fade.module.scss";
import { Flex } from "./Flex.js";

export type BaseColor =
  | `${ColorScheme}-${ColorWeight}`
  | `${ColorScheme}-alpha-${ColorWeight}`
  | "surface"
  | "overlay"
  | "page"
  | "transparent";

interface FadeProps extends React.ComponentProps<typeof Flex> {
  className?: string;
  to?: "bottom" | "top" | "left" | "right";
  base?: BaseColor;
  /** Backdrop blur: a number is on the token scale (`8` is 0.5rem), a string a CSS length, `0` none. Default 0.5rem. */
  blur?: number | CSSUnit;
  pattern?: {
    display?: boolean;
    size?: SpacingToken;
  };
  style?: React.CSSProperties;
  children?: ReactNode;
}

const Fade = ({
  ref,
  to = "bottom",
  base = "page",
  pattern = {
    display: false,
    size: "4",
  },
  blur,
  position = "relative",
  children,
  className,
  style,
  ...rest
}: FadeProps) => {
  const getBaseVar = (base: BaseColor) => {
    if (base === "page") return "var(--page-background)";
    if (base === "surface") return "var(--surface-background)";
    if (base === "overlay") return "var(--backdrop)";
    if (base === "transparent") return "var(--static-transparent)";

    const [scheme, weight] = base.includes("alpha") ? base.split("-alpha-") : base.split("-");

    return base.includes("alpha")
      ? `var(--${scheme}-alpha-${weight})`
      : `var(--${scheme}-background-${weight})`;
  };

  const flat = blur === 0;
  const blurRadius = blur === undefined || flat ? undefined : cssLength(blur);

  return (
    <Flex
      ref={ref}
      fillWidth
      // The gradient, blur and pattern are painted on a layer behind the
      // children (`.mask::before`), which needs a positioned box. An
      // `absolute` or `fixed` Fade passes its own.
      position={position}
      style={
        {
          "--base-color": getBaseVar(base),
          "--gradient-direction":
            to === "top"
              ? "0deg"
              : to === "right"
                ? "90deg"
                : to === "bottom"
                  ? "180deg"
                  : "270deg",
          ...(blurRadius && { "--fade-blur": blurRadius }),
          ...(pattern.display && {
            "--fade-pattern-size": `var(--static-space-${pattern.size ?? "4"})`,
          }),
          ...style,
        } as React.CSSProperties
      }
      className={classNames(
        styles.mask,
        flat && styles.flat,
        pattern.display && styles.pattern,
        className,
      )}
      {...rest}
    >
      {children}
    </Flex>
  );
};

Fade.displayName = "Fade";

export { Fade };
