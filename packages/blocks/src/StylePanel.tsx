"use client";

import {
  StylePanelAdvanced,
  StylePanelBodyText,
  StylePanelColor,
  type StylePanelCustomColors,
  type StylePanelLabels,
  StylePanelPage,
  StylePanelRoot,
  type StylePanelRootProps,
  StylePanelSolidStyle,
  type StylePanelVisibility,
} from "./StylePanelSections.js";

export type {
  StyleFontsRowProps,
  StyleGroupProps,
  StylePanelCustomColors,
  StylePanelCustomLabels,
  StylePanelFontLabels,
  StylePanelFontPair,
  StylePanelGroupLabels,
  StylePanelHeading,
  StylePanelLabels,
  StylePanelLabelWidth,
  StylePanelNameLabels,
  StylePanelNeutralCustomLabels,
  StylePanelOptionLabels,
  StylePanelRootProps,
  StylePanelRowLabels,
  StylePanelSchemeRow,
  StylePanelSectionProps,
  StylePanelSiteProps,
  StylePanelSize,
  StylePanelSwatchLabels,
  StylePanelSwatchLayout,
  StylePanelTileLabels,
  StylePanelValue,
  StylePanelVisibility,
  StyleRowProps,
  StyleScalingRowProps,
  StyleSchemeRowProps,
  StyleTileRowProps,
} from "./StylePanelSections.js";
export {
  StylePanelAccent,
  StylePanelAdvanced,
  StylePanelBodyLineHeight,
  StylePanelBodySize,
  StylePanelBodyText,
  StylePanelBrand,
  StylePanelColor,
  StylePanelDataStyle,
  StylePanelDensity,
  StylePanelEffect,
  StylePanelFonts,
  StylePanelGroup,
  StylePanelNeutral,
  StylePanelPage,
  StylePanelRoot,
  StylePanelRow,
  StylePanelScaling,
  StylePanelSection,
  StylePanelShape,
  StylePanelSite,
  StylePanelSolid,
  StylePanelSolidStyle,
  StylePanelSurface,
  StylePanelTheme,
  StylePanelTint,
  StylePanelTransition,
  useStylePanel,
} from "./StylePanelSections.js";

export interface StylePanelProps extends StylePanelRootProps {
  /** Hide whole sections or individual rows. Omitted keys stay visible. */
  visibility?: StylePanelVisibility;
  /**
   * Restated from `StylePanelRootProps` — indexed so the types stay tied to
   * one declaration — because this is the component's public surface, and an
   * inherited prop is invisible to anything reading the generated spec.
   */
  value?: StylePanelRootProps["value"];
  onValueChange?: StylePanelRootProps["onValueChange"];
  /**
   * Every string the panel shows or announces, over the English defaults.
   * Restated for the same reason; it names its type rather than indexing it,
   * so the spec points at the shape a translation fills in.
   */
  labels?: StylePanelLabels;
  /**
   * End the colour rows' swatches with one for a colour of the host's own,
   * edited in a colour field and reported as `brandSeed`, `accentSeed` or
   * `neutralSeed`. `true` offers it on Brand and Accent; list the rows
   * (`["brand", "accent", "neutral"]`) to choose, Neutral included.
   * Controlled mode only: bound to ThemeProvider, which takes no seed from
   * the panel, the swatch does not render. The panel never generates the
   * scheme; the host renders it from the seed.
   */
  customColors?: StylePanelCustomColors;
  /** Put each row's label above its control, for a narrow sidebar. */
  stacked?: boolean;
}

const visible = (section: { section?: boolean } | undefined) => section?.section !== false;

/**
 * The default arrangement of every style section.
 *
 * It is a plain composition of its own parts, so a host that needs a different
 * arrangement — or only two of the sections — can drop this and compose
 * `StylePanelPage`, `StylePanelBrand` and the rest directly inside
 * `StylePanelRoot`. Pass `value` and `onValueChange` to take over the state, in
 * which case nothing is written to ThemeProvider or storage, and `labels` to
 * translate it.
 */
const StylePanel = ({ ref, visibility, customColors, ...rest }: StylePanelProps) => (
  <StylePanelRoot ref={ref} {...rest}>
    {visible(visibility?.page) && <StylePanelPage rows={visibility?.page} />}
    {visible(visibility?.color) && (
      <StylePanelColor rows={visibility?.color} customColors={customColors} />
    )}
    {visible(visibility?.solidStyle) && <StylePanelSolidStyle rows={visibility?.solidStyle} />}
    {visibility?.bodyText?.section === true && <StylePanelBodyText rows={visibility?.bodyText} />}
    {visible(visibility?.advanced) && <StylePanelAdvanced rows={visibility?.advanced} />}
  </StylePanelRoot>
);

StylePanel.displayName = "StylePanel";

export { StylePanel };
