"use client";

import React, { type HTMLAttributes, Suspense } from "react";
import classNames from "../utils/cx.js";
import styles from "./RowActions.module.scss";
import type { RowMenuProps } from "./RowMenu.impl.js";

// Loaded only by a row that has a menu, so a plain nav row or tree does not
// carry Dropdown's weight.
const RowMenuImpl = React.lazy(() => import("./RowMenu.impl.js"));

interface RowMenuSlotProps extends RowMenuProps {
  /** `over` sits on the end of the row, beside its control; `inline` is part of the row. */
  placement: "over" | "inline";
  slotProps?: HTMLAttributes<HTMLSpanElement>;
}

/** The "…" at the end of a row: hidden until the row is in use, always there on touch. */
export const RowMenu = ({ placement, slotProps, ...menu }: RowMenuSlotProps) => (
  <span
    data-row-actions=""
    {...slotProps}
    className={classNames(styles.actions, styles[placement], slotProps?.className)}
  >
    <Suspense fallback={null}>
      <RowMenuImpl {...menu} />
    </Suspense>
  </span>
);
