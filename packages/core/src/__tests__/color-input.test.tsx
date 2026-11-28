import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ColorInput } from "../components/ColorInput";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";
import { changeDetails } from "../test/changeDetails";

/**
 * ColorInput wraps a native colour field. It reports a hex string, or an
 * `rgba()` string with `supportAlpha` (keeping the opacity it was given), shows
 * the chosen colour as hex text (with its opacity below 100%) and as a swatch
 * that reopens the picker, and has a button that clears the colour.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const ControlledColor = ({
  initial = "",
  onValueChange,
  ...props
}: { initial?: string } & Partial<React.ComponentProps<typeof ColorInput>>) => {
  const [value, setValue] = useState(initial);
  return (
    <ColorInput
      id="brand"
      label="Brand colour"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      {...props}
    />
  );
};

const field = () => screen.getByLabelText("Brand colour") as HTMLInputElement;

describe("ColorInput", () => {
  it("renders a labelled native colour field", () => {
    render(<ControlledColor />, { wrapper });
    expect(field()).toHaveAttribute("type", "color");
  });

  it("reports the picked colour as hex and shows it", () => {
    const onValueChange = vi.fn();
    render(<ControlledColor onValueChange={onValueChange} />, { wrapper });
    fireEvent.change(field(), { target: { value: "#ff8800" } });
    expect(onValueChange).toHaveBeenCalledWith("#ff8800");
    expect(screen.getByText("#ff8800")).toBeInTheDocument();
  });

  it("starts from a hex value", () => {
    render(<ControlledColor initial="#336699" />, { wrapper });
    expect(field().value).toBe("#336699");
    expect(screen.getByText("#336699")).toBeInTheDocument();
  });

  it("with supportAlpha, reports rgba() and keeps the opacity it started with", () => {
    const onValueChange = vi.fn();
    render(
      <ControlledColor
        supportAlpha
        initial="rgba(51, 102, 153, 0.5)"
        onValueChange={onValueChange}
      />,
      {
        wrapper,
      },
    );
    expect(field().value).toBe("#336699");

    fireEvent.change(field(), { target: { value: "#ff0000" } });
    expect(onValueChange).toHaveBeenCalledWith("rgba(255, 0, 0, 0.5)");
  });

  it("with supportAlpha, shows hex and the opacity below 100%, hex alone at 100%", () => {
    const { unmount } = render(<ControlledColor supportAlpha initial="rgba(49, 23, 77, 0.77)" />, {
      wrapper,
    });
    expect(screen.getByText("#31174d 77%")).toBeInTheDocument();
    expect(screen.queryByText(/rgba/)).toBeNull();
    unmount();

    render(<ControlledColor supportAlpha initial="rgba(49, 23, 77, 1)" />, { wrapper });
    expect(screen.getByText("#31174d")).toBeInTheDocument();
  });

  it("clears the colour with the remove button", () => {
    const onValueChange = vi.fn();
    render(<ControlledColor initial="#336699" onValueChange={onValueChange} />, { wrapper });
    // jsdom 30 throws computing styles inside this field's suffix (its calc()
    // width). So no visibility check on the query (`hidden: true`; nothing is
    // hidden) and a bare click event rather than user-event, whose hover opens
    // the button's tooltip and has floating-ui compute styles there.
    const remove = () => screen.queryByRole("button", { name: "Remove", hidden: true });

    fireEvent.click(remove() as HTMLElement);
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(screen.queryByText("#336699")).toBeNull();
    expect(remove()).toBeNull();
  });

  it("opens Once UI's picker from the field, and a pick reports its colour", async () => {
    const onValueChange = vi.fn();
    render(<ControlledColor initial="#336699" onValueChange={onValueChange} />, { wrapper });
    fireEvent.click(field());
    const dialog = await screen.findByRole("dialog", { name: "Brand colour", hidden: true });
    const hex = dialog.querySelector<HTMLInputElement>("input:not([type=color])");
    expect(hex).not.toBeNull();
    fireEvent.change(hex as HTMLInputElement, { target: { value: "#ff0000" } });
    fireEvent.keyDown(hex as HTMLInputElement, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("#ff0000");
    // The dialog is named after the field too, so find the field by its id.
    expect((document.getElementById("brand") as HTMLInputElement).value).toBe("#ff0000");
  });

  it('with picker="native", reopens the browser\'s picker from the swatch', async () => {
    const user = userEvent.setup();
    render(<ControlledColor initial="#336699" picker="native" />, { wrapper });
    const click = vi.spyOn(field(), "click");
    const swatch = document.querySelector<HTMLElement>(".prefix");
    expect(swatch).not.toBeNull();
    await user.click(swatch as HTMLElement);
    expect(click).toHaveBeenCalled();
  });

  it("disables the field", () => {
    render(<ControlledColor disabled />, { wrapper });
    expect(field()).toBeDisabled();
  });

  it("has no axe violations, empty or with a colour", async () => {
    const empty = render(<ControlledColor />, { wrapper });
    await expectNoAxeViolations(empty.container);
    empty.unmount();

    const filled = render(<ControlledColor initial="#336699" />, { wrapper });
    await expectNoAxeViolations(filled.container);
  });

  // The forwarded ref used to be ignored in favour of an internal one.
  it("forwards its ref to the input", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <ColorInput ref={ref} id="brand" label="Brand colour" value="" onValueChange={vi.fn()} />,
      {
        wrapper,
      },
    );
    expect(ref.current).toBe(field());
  });

  // `value` used to only seed internal state, so a parent that changed it
  // after mount (a reset, or a value loaded later) was ignored: the same class
  // of bug as NumberInput's (ROADMAP W2).
  it("follows its value prop after mount", () => {
    const { rerender } = render(
      <ColorInput id="brand" label="Brand colour" value="#336699" onValueChange={vi.fn()} />,
      { wrapper },
    );
    rerender(
      <ColorInput id="brand" label="Brand colour" value="#ff0000" onValueChange={vi.fn()} />,
    );
    expect(field().value).toBe("#ff0000");
    expect(screen.getByText("#ff0000")).toBeInTheDocument();

    // A reset from outside clears it, swatch and text included.
    rerender(<ColorInput id="brand" label="Brand colour" value="" onValueChange={vi.fn()} />);
    expect(screen.queryByText("#ff0000")).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove", hidden: true })).toBeNull();
  });

  it("follows an rgba() value's opacity", () => {
    const onValueChange = vi.fn();
    const props = { id: "brand", label: "Brand colour", supportAlpha: true, onValueChange };
    const { rerender } = render(<ColorInput {...props} value="rgba(51, 102, 153, 0.5)" />, {
      wrapper,
    });
    rerender(<ColorInput {...props} value="rgba(255, 0, 0, 0.25)" />);
    expect(field().value).toBe("#ff0000");

    // The next pick keeps the opacity that came in with the value.
    fireEvent.change(field(), { target: { value: "#00ff00" } });
    expect(onValueChange).toHaveBeenLastCalledWith("rgba(0, 255, 0, 0.25)", changeDetails);
  });

  it("keeps the user's pick when the parent passes it back, or never does", () => {
    const onValueChange = vi.fn();
    render(<ControlledColor initial="#336699" onValueChange={onValueChange} />, { wrapper });
    fireEvent.change(field(), { target: { value: "#ff8800" } });
    expect(field().value).toBe("#ff8800");

    // A parent that ignores onValueChange keeps passing the same value.
    const { container } = render(
      <ColorInput id="other" label="Other colour" value="#336699" onValueChange={vi.fn()} />,
      { wrapper },
    );
    const other = container.querySelector<HTMLInputElement>("#other") as HTMLInputElement;
    fireEvent.change(other, { target: { value: "#00ff00" } });
    expect(other.value).toBe("#00ff00");
  });
});
