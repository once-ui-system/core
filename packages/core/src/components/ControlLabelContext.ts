"use client";

import { createContext, useContext } from "react";

/**
 * The id(s) of a visible label rendered outside a control, as `Setting` and
 * `SettingAxes` do. A control with no name of its own points
 * `aria-labelledby` at it, so the row's label is also the control's name.
 */
export const ControlLabelContext = createContext<string | undefined>(undefined);

export const useControlLabel = () => useContext(ControlLabelContext);

/**
 * The radius a control takes from the row it sits in. A `Setting` pill row is
 * fully rounded, so the buttons and fields inside it are too (`"full"`): a
 * square-cornered control in a round row reads as a mistake. `Dropdown` resets
 * it for its panel, so a picker opened from the row keeps its own radii.
 * A control given `corners` keeps them.
 */
export const ControlRadiusContext = createContext<"full" | undefined>(undefined);

export const useControlRadius = () => useContext(ControlRadiusContext);
