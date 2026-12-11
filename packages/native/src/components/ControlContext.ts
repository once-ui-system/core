import { createContext, useContext } from "react";

/**
 * The name a `Setting` row gives the control it holds, as core's
 * `ControlLabelContext`. The web links the two with `aria-labelledby`; a
 * phone's screen reader has no such link, so the row hands its label down as
 * text and a control with no name of its own reads it as its label.
 */
export const ControlLabelContext = createContext<string | undefined>(undefined);

/** Core's `ControlRadiusContext`: a pill row rounds the controls inside it. */
export const ControlRadiusContext = createContext<"full" | undefined>(undefined);

export const useControlLabel = () => useContext(ControlLabelContext);
export const useControlRadius = () => useContext(ControlRadiusContext);

/**
 * Set by a `Setting` row: a control that sizes to its content on its own (a
 * `Select`) fills the row's control area instead, and in a pill row fields
 * take the row's height.
 */
export const ControlFillContext = createContext(false);

export const useControlFill = () => useContext(ControlFillContext);
