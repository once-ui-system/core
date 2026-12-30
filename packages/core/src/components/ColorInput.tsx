"use client";
import type React from "react";
import { useCallback, useImperativeHandle, useRef, useState } from "react";
import { type ChangeDetails, reportChange } from "../internal/changeDetails.js";
import { useLabels } from "../internal/localeLabels.js";
import { parseColor, toHex } from "../utils/colorMath.js";
import { ColorPicker, type ColorPickerLabels } from "./ColorPicker.js";
import { Column } from "./Column.js";
import { Dropdown } from "./Dropdown.js";
import { DropdownComboboxContext } from "./DropdownTriggerContext.js";
import { Flex } from "./Flex.js";
import { useFieldSize } from "./FormContext.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Input, type InputProps } from "./Input.js";
import { Row } from "./Row.js";
import { Slider } from "./Slider.js";
import { Text } from "./Text.js";

/** The field's own controls. Omitted fields keep the English default. */
interface ColorInputLabels {
  /** The clear button's name and tooltip. Defaults to `"Remove"`. */
  remove?: string;
  /** The opacity button's name and tooltip, with `supportAlpha`. Defaults to `"Adjust opacity"`. */
  adjustOpacity?: string;
  /** The opacity slider's label, with `supportAlpha`. Defaults to `"Opacity"`. */
  opacity?: string;
}

const DEFAULT_LABELS: Required<ColorInputLabels> = {
  remove: "Remove",
  adjustOpacity: "Adjust opacity",
  opacity: "Opacity",
};

interface ColorInputProps extends Omit<InputProps, "value" | "defaultValue" | "onValueChange"> {
  /** The colour, controlled: a hex, or an `rgba()` with `supportAlpha`. Leave
   *  it out to let the field keep its own, starting from `defaultValue`. */
  value?: string;
  /** The starting colour of an uncontrolled ColorInput (no `value`). */
  defaultValue?: string;
  /** Receives the new colour after a pick, an opacity change or a clear (`""`). */
  onValueChange?: (value: string, details?: ChangeDetails) => void;
  supportAlpha?: boolean;
  /** The clear and opacity controls' text, for a translated interface. */
  labels?: ColorInputLabels;
  /**
   * What a click on the field opens. `"once"` (the default) is Once UI's
   * `ColorPicker` in a dropdown: the same on every browser, with opacity,
   * hex/RGB/OKLCH, the theme's colours and `swatches`. `"native"` is the
   * browser's own picker, as before 3.2.
   */
  picker?: "once" | "native";
  /** With `picker="once"`: colours offered as swatches, after the theme's. */
  swatches?: string[];
  /** With `picker="once"`: the picker's text, for a translated interface. */
  pickerLabels?: ColorPickerLabels;
}
const hexToRgba = (hex: string, alpha: number): string => {
  if (!hex) return "";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha / 100})`;
};
const rgbaToHex = (rgba: string): { hex: string; alpha: number } => {
  const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return { hex: "", alpha: 100 };
  const r = parseInt(match[1]);
  const g = parseInt(match[2]);
  const b = parseInt(match[3]);
  const a = match[4] ? parseFloat(match[4]) * 100 : 100;
  const hex = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
  return { hex, alpha: Math.round(a) };
};
/** The hex colour and the opacity (0–100) a `value` holds. */
const parseValue = (value: string | undefined): { hex: string; alpha: number } =>
  !value
    ? { hex: "", alpha: 100 }
    : value.startsWith("rgba")
      ? rgbaToHex(value)
      : { hex: value, alpha: 100 };
/** The swatch's room, then the field's own inset (`--fld-inset` in Input's styles). */
const TEXT_START = "calc(var(--static-space-32) + var(--static-space-4) + var(--fld-inset))";

const ColorInput = ({
  ref,
  label,
  id,
  value,
  defaultValue,
  onValueChange,
  onChange,
  supportAlpha = false,
  labels,
  picker = "once",
  swatches,
  pickerLabels,
  ...props
}: ColorInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const text = useLabels("colorInput", DEFAULT_LABELS, labels);
  const colorInputRef = useRef<HTMLInputElement>(null);
  // The input needs its own ref to open the picker from the swatch; this
  // hands the same element to the caller's ref.
  useImperativeHandle(ref, () => colorInputRef.current as HTMLInputElement);
  const [isAlphaDropdownOpen, setIsAlphaDropdownOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const own = picker === "once";
  // Uncontrolled, these are the colour itself, from `defaultValue`.
  const [hexValue, setHexValue] = useState(() => parseValue(value ?? defaultValue).hex);
  const [alpha, setAlpha] = useState(() => parseValue(value ?? defaultValue).alpha);
  // At xxs Input hides the label and shows it as the placeholder, but a
  // colour input draws no placeholder, so an empty xxs field would show
  // nothing but the eyedropper. The text overlay shows it instead. Hidden
  // from assistive technology: the hidden <label> already names the field.
  const compact = useFieldSize(props.size) === "xxs";
  const floating = Boolean(label) && !compact;
  const emptyText = compact && !hexValue ? (props.placeholder ?? label) : undefined;

  /**
   * Follow `value` after mount. It used to seed the state once and never
   * again, so a colour changed from outside (a reset, a value loaded later,
   * an undo) left the field showing the old one, as NumberInput did.
   * Only a CHANGE of the prop is followed, so the echo of the user's own
   * pick sets what the field already shows, and a parent that never passes
   * the pick back keeps it. Adjusted during render rather than in an
   * effect, so the field never paints the stale colour first.
   */
  const [followed, setFollowed] = useState(value);
  if (value !== followed) {
    setFollowed(value);
    const next = parseValue(value);
    setHexValue(next.hex);
    setAlpha(next.alpha);
  }
  const handleHexClick = () => {
    if (own) {
      if (!props.disabled && !props.readOnly) setIsPickerOpen(true);
      return;
    }
    if (colorInputRef.current) {
      colorInputRef.current.click();
    }
  };
  // The alpha a native change pairs with, current even inside a closure made
  // before an alpha change in the same pick.
  const alphaRef = useRef(alpha);
  alphaRef.current = alpha;
  const handleColorChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newHex = e.target.value;
      setHexValue(newHex);
      // The native event first, so a form library's `register()` hears it.
      onChange?.(e);
      if (supportAlpha) {
        const rgbaValue = hexToRgba(newHex, alphaRef.current);
        reportChange(onValueChange, rgbaValue, e);
      } else {
        reportChange(onValueChange, newHex, e);
      }
    },
    [supportAlpha, onChange, onValueChange],
  );
  const handleAlphaChange = useCallback(
    (newAlpha: number) => {
      setAlpha(newAlpha);
      if (hexValue) {
        const rgbaValue = hexToRgba(hexValue, newAlpha);
        reportChange(onValueChange, rgbaValue);
      }
    },
    [hexValue, onValueChange],
  );
  /**
   * A pick in Once UI's picker. A new colour goes through the native input
   * (its value set, an `input` event fired) so `onChange` and a form
   * library's `register()` hear it as they hear the browser's picker.
   */
  const handlePickerChange = (picked: string) => {
    const rgb = parseColor(picked);
    if (!rgb) return;
    const nextHex = toHex({ ...rgb, a: 1 });
    const nextAlpha = Math.round(rgb.a * 100);
    if (supportAlpha && nextAlpha !== alphaRef.current) {
      alphaRef.current = nextAlpha;
      setAlpha(nextAlpha);
      if (nextHex === hexValue) reportChange(onValueChange, hexToRgba(nextHex, nextAlpha));
    }
    if (nextHex === hexValue) return;
    const input = colorInputRef.current;
    const setter =
      input && Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (input && setter) {
      setter.call(input, nextHex);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      setHexValue(nextHex);
      reportChange(onValueChange, supportAlpha ? hexToRgba(nextHex, alphaRef.current) : nextHex);
    }
  };
  const handleReset = () => {
    setHexValue("");
    setAlpha(100);
    reportChange(onValueChange, "");
    // The clear button unmounts with the colour; without this, focus
    // dropped to the page and a keyboard user lost their place.
    colorInputRef.current?.focus();
  };
  const field = (
    <Input
      style={{ cursor: "pointer" }}
      id={id}
      ref={colorInputRef}
      label={label}
      type="color"
      value={hexValue}
      {...props}
      prefix={
        <Flex>
          {" "}
          <Flex
            width={hexValue ? "0" : "20"}
            opacity={hexValue ? 0 : 100}
            transition="micro-medium"
            style={{ transform: hexValue ? "scale(0)" : "scale(1)" }}
          >
            {" "}
            <Row marginLeft="4" padding="2">
              <Icon size="xs" name="eyeDropper" onBackground="neutral-medium" />
            </Row>{" "}
          </Flex>{" "}
          <Flex
            border="neutral-strong"
            className={`prefix ${hexValue ? "" : "hidden"}`}
            onClick={handleHexClick}
            height="20"
            marginLeft="4"
            width={hexValue ? "20" : "0"}
            cursor="interactive"
            radius="xs"
            opacity={hexValue ? 100 : 0}
            transition="micro-medium"
            style={{
              backgroundColor: supportAlpha ? hexToRgba(hexValue, alpha) : hexValue,
              transform: hexValue ? "scale(1)" : "scale(0)",
            }}
          />{" "}
        </Flex>
      }
      suffix={
        <Flex
          className={`suffix ${hexValue || emptyText ? "" : "hidden"}`}
          position="absolute"
          cursor="interactive"
          // Right under the floating label, which starts at the field's own inset
          // past the swatch.
          style={{
            insetInlineStart: TEXT_START,
            width: `calc(100% - ${TEXT_START})`,
          }}
        >
          {" "}
          <Flex
            onClick={handleHexClick}
            fillWidth
            opacity={hexValue || emptyText ? 100 : 0}
            transition="micro-medium"
            // With a floating label the value line sits below the field's
            // middle, where this overlay starts. Without one (no label, or
            // xxs, which hides it) the value is centred, so the text centres
            // on the overlay's top as the clear button beside it does.
            style={floating ? undefined : { transform: "translateY(-50%)" }}
          >
            {" "}
            {hexValue ? (
              // A colour code reads left to right in any language.
              <bdi dir="ltr">
                {supportAlpha && alpha < 100 ? `${hexValue} ${alpha}%` : hexValue}
              </bdi>
            ) : emptyText ? (
              <Text aria-hidden="true" onBackground="neutral-weak">
                {emptyText}
              </Text>
            ) : (
              ""
            )}{" "}
          </Flex>{" "}
          {hexValue && (
            <Flex
              position="absolute"
              gap="4"
              style={{ insetInlineEnd: "var(--static-space-12)", transform: "translateY(-50%)" }}
            >
              {" "}
              {supportAlpha && !own && (
                <Dropdown
                  sheet={false}
                  open={isAlphaDropdownOpen}
                  onOpenChange={setIsAlphaDropdownOpen}
                  placement="top-end"
                  trigger={
                    <IconButton
                      variant="secondary"
                      tooltip={text.adjustOpacity}
                      tooltipPosition="left"
                      icon="opacity"
                      // Left out above xxs, so the density sets it.
                      size={compact ? "s" : undefined}
                    />
                  }
                >
                  <Column padding="16" gap="12" fillWidth minWidth="12rem">
                    {" "}
                    <Slider
                      value={alpha}
                      onValueChange={handleAlphaChange}
                      min={0}
                      max={100}
                      step={1}
                      label={text.opacity}
                      showValue
                    />{" "}
                  </Column>
                </Dropdown>
              )}{" "}
              <IconButton
                type="button"
                onClick={handleReset}
                variant="secondary"
                tooltip={text.remove}
                tooltipPosition={supportAlpha ? "bottom" : "left"}
                icon="close"
                size={compact ? "s" : undefined}
              />{" "}
            </Flex>
          )}{" "}
        </Flex>
      }
      onChange={handleColorChange}
      {...(own && {
        // The browser's picker stays shut; Once UI's opens in its place.
        onClick: (e: React.MouseEvent<HTMLInputElement>) => {
          props.onClick?.(e);
          e.preventDefault();
          handleHexClick();
        },
        onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
          props.onKeyDown?.(e);
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleHexClick();
          }
        },
      })}
    />
  );

  if (!own) return field;

  const pickerValue = hexValue || "#808080";
  // The field is the control, as DateInput's is: the wrapper claims no
  // `role="button"` around it (an input inside a button is nested
  // interactive content) and leaves focus with the field.
  return (
    <DropdownComboboxContext.Provider value={true}>
      <Dropdown
        sheet={false}
        fillWidth
        // As wide as the field, but never narrower than the picker's own
        // 18rem plus padding, so HEX / RGB / OKLCH all fit beside a narrow
        // field. The panel is still capped at the space available on phones.
        minWidth="19.5rem"
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        disableTriggerClick
        handleArrowNavigation={false}
        placement="bottom-start"
        trigger={field}
      >
        <Column
          padding="12"
          role="dialog"
          aria-label={typeof label === "string" ? label : undefined}
        >
          <ColorPicker
            style={{ width: "100%" }}
            value={supportAlpha ? hexToRgba(pickerValue, alpha) : pickerValue}
            onValueChange={handlePickerChange}
            supportAlpha={supportAlpha}
            swatches={swatches}
            labels={pickerLabels}
          />
        </Column>
      </Dropdown>
    </DropdownComboboxContext.Provider>
  );
};
ColorInput.displayName = "ColorInput";

export type { ColorInputLabels, ColorInputProps };
export { ColorInput };
