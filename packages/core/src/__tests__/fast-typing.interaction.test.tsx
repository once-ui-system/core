import { act, render, screen } from "@testing-library/react";
import { type ComponentType, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Input, type InputProps } from "../components/Input";
import { Textarea, type TextareaProps } from "../components/Textarea";

/** Sets the field's text and fires `input`, as a key press does, with no pause for React after it. */
const type = (field: HTMLInputElement | HTMLTextAreaElement, text: string) => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set?.call(field, text);
  field.dispatchEvent(new Event("input", { bubbles: true }));
};

const fields: [string, ComponentType<InputProps & TextareaProps>][] = [
  ["Input", Input],
  ["Textarea", Textarea],
];

// A slow machine: the next key arrives before React has done the work the
// last one left. 50 of those in a row is React's limit.
describe("typing faster than React can keep up", () => {
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => {
    event.preventDefault();
    errors.push(event.error);
  };
  beforeEach(() => {
    errors.length = 0;
    window.addEventListener("error", onError);
  });
  afterEach(() => {
    window.removeEventListener("error", onError);
    env.IS_REACT_ACT_ENVIRONMENT = true;
    vi.restoreAllMocks();
  });

  it.each(fields)("%s keeps every letter of a controlled value", async (_name, Field) => {
    function Demo() {
      const [value, setValue] = useState("");
      return (
        <Field
          id="field"
          label="Message"
          value={value}
          onChange={(event: { target: { value: string } }) => setValue(event.target.value)}
        />
      );
    }
    render(<Demo />);
    const field = screen.getByLabelText<HTMLInputElement>("Message");
    env.IS_REACT_ACT_ENVIRONMENT = false;
    for (let n = 1; n <= 120; n++) type(field, "a".repeat(n));
    env.IS_REACT_ACT_ENVIRONMENT = true;
    await act(async () => {});
    expect(errors).toEqual([]);
    expect(field.value).toBe("a".repeat(120));
  });

  it.each(fields)("%s floats its label with the text and rests it without", async (_n, Field) => {
    const label = () => screen.getByText("Message").closest("label")?.className ?? "";
    const { rerender } = render(<Field id="field" label="Message" value="" onChange={() => {}} />);
    const resting = label();
    rerender(<Field id="field" label="Message" value="a" onChange={() => {}} />);
    expect(label()).not.toBe(resting);
    rerender(<Field id="field" label="Message" value="" onChange={() => {}} />);
    expect(label()).toBe(resting);
  });
});
