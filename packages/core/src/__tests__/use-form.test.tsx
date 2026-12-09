import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { Checkbox } from "../components/Checkbox";
import { Field } from "../components/Field";
import { Form } from "../components/Form";
import { FormErrorSummary } from "../components/FormErrorSummary";
import { Input } from "../components/Input";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { type FormErrors, useForm } from "../hooks/useForm";
import { expectNoAxeViolations } from "../test/axe";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  name: z.string().min(1, "Enter a name"),
  members: z.array(z.object({ email: z.string().email("Enter a member's email") })),
  terms: z.literal(true, { message: "Accept the terms" }),
});

const initial = { email: "", name: "", members: [] as { email: string }[], terms: false };

function Signup({ onSubmit }: { onSubmit: (values: typeof initial) => unknown }) {
  const form = useForm({ initialValues: initial, schema, onSubmit });
  const members = form.array("members");
  return (
    <Form as="form" onSubmit={form.handleSubmit}>
      <FormErrorSummary errors={form.summary} title="Fix these" />
      <Field label="Email" {...form.field("email")}>
        <Input {...form.control("email")} />
      </Field>
      <Field label="Name" {...form.field("name")}>
        <Input {...form.control("name")} />
      </Field>
      {members.items.map((row) => (
        <Field
          key={row.key}
          label={`Member ${row.index + 1}`}
          {...form.field(`members.${row.index}.email`)}
        >
          <Input {...form.control(`members.${row.index}.email`)} />
        </Field>
      ))}
      <Checkbox label="I accept the terms" {...form.checkbox("terms")} />
      <button type="button" onClick={() => members.append({ email: "" })}>
        Add member
      </button>
      <button type="submit">Save</button>
      <output data-testid="dirty">{String(form.isDirty)}</output>
    </Form>
  );
}

describe("useForm", () => {
  it("shows no error before a field is left, then validates on blur", async () => {
    const user = userEvent.setup();
    render(<Signup onSubmit={() => {}} />, { wrapper: wrap });
    const email = screen.getByLabelText("Email");
    await user.type(email, "nope");
    expect(screen.queryByText("Enter a valid email")).toBeNull();
    await user.tab();
    expect(await screen.findByText("Enter a valid email")).toBeTruthy();
    expect(email.getAttribute("aria-invalid")).toBe("true");
    // Once touched, fixing the value clears the error as the person types.
    await user.clear(email);
    await user.type(email, "a@b.co");
    await vi.waitFor(() => expect(screen.queryByText("Enter a valid email")).toBeNull());
  });

  it("blocks a failed submit, fills the summary and links each entry to its control", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { container } = render(<Signup onSubmit={onSubmit} />, { wrapper: wrap });
    await user.click(screen.getByRole("button", { name: "Save" }));
    const summary = await screen.findByText("Fix these");
    expect(summary).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
    const link = screen.getByRole("link", { name: "Enter a name" });
    await user.click(link);
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    expect(screen.getAllByText("Accept the terms").length).toBeGreaterThan(0);
    await expectNoAxeViolations(container);
  });

  it("submits the values once they pass and tracks dirty state", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Signup onSubmit={onSubmit} />, { wrapper: wrap });
    expect(screen.getByTestId("dirty").textContent).toBe("false");
    await user.type(screen.getByLabelText("Email"), "a@b.co");
    await user.type(screen.getByLabelText("Name"), "Ada");
    expect(screen.getByTestId("dirty").textContent).toBe("true");
    await user.click(screen.getByRole("button", { name: "Add member" }));
    await user.type(screen.getByLabelText("Member 1"), "m@b.co");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Save" }));
    await vi.waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        { email: "a@b.co", name: "Ada", members: [{ email: "m@b.co" }], terms: true },
        expect.anything(),
      ),
    );
  });

  it("keeps errors and keys on the right row when rows are removed and moved", async () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues: { rows: [{ v: "a" }, { v: "" }, { v: "c" }] },
        validate: (values) => {
          const errors: FormErrors = {};
          values.rows.forEach((row, index) => {
            if (!row.v) errors[`rows.${index}.v`] = "Required";
          });
          return errors;
        },
      }),
    );
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(result.current.errors).toEqual({ "rows.1.v": "Required" });
    const keys = result.current.array("rows").items.map((item) => item.key);

    act(() => result.current.array("rows").remove(0));
    await vi.waitFor(() => expect(result.current.errors).toEqual({ "rows.0.v": "Required" }));
    expect(result.current.array("rows").items.map((item) => item.key)).toEqual([keys[1], keys[2]]);

    act(() => result.current.array("rows").move(0, 1));
    await vi.waitFor(() => expect(result.current.errors).toEqual({ "rows.1.v": "Required" }));
    expect(result.current.values.rows).toEqual([{ v: "c" }, { v: "" }]);
    expect(result.current.array("rows").items.map((item) => item.key)).toEqual([keys[2], keys[1]]);
  });

  it("merges a validate function over the schema, drops stale async results and resets", async () => {
    let resolveSlow: (errors: FormErrors) => void = () => {};
    const validate = vi
      .fn()
      .mockImplementationOnce(() => new Promise<FormErrors>((resolve) => (resolveSlow = resolve)))
      .mockImplementation(() => ({ name: "Taken" }));
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: "x", name: "" },
        schema: z.object({ email: z.string().email("Bad email"), name: z.string() }),
        validate,
        validateOn: "change",
      }),
    );
    act(() => result.current.setValue("name", "a"));
    act(() => result.current.setValue("name", "ab"));
    await vi.waitFor(() =>
      expect(result.current.errors).toEqual({ email: "Bad email", name: "Taken" }),
    );
    await act(async () => resolveSlow({ name: "stale" }));
    expect(result.current.errors.name).toBe("Taken");
    expect(result.current.error("name")).toBe("Taken");
    expect(result.current.isFieldDirty("name")).toBe(true);

    act(() => result.current.reset());
    expect(result.current.values).toEqual({ email: "x", name: "" });
    expect(result.current.errors).toEqual({});
    expect(result.current.isDirty).toBe(false);
  });

  it("holds isSubmitting until onSubmit settles", async () => {
    let finish: () => void = () => {};
    const { result } = renderHook(() =>
      useForm({
        initialValues: { a: 1 },
        onSubmit: () => new Promise<void>((resolve) => (finish = resolve)),
      }),
    );
    let done: Promise<boolean> = Promise.resolve(false);
    act(() => {
      done = result.current.handleSubmit();
    });
    await vi.waitFor(() => expect(result.current.isSubmitting).toBe(true));
    await act(async () => {
      finish();
      await done;
    });
    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.submitCount).toBe(1);
  });
});

describe("Form noValidate", () => {
  it("turns off the browser's checks on a real form only", () => {
    const { container, rerender } = render(<Form as="form" noValidate />);
    expect(container.querySelector("form")?.noValidate).toBe(true);
    rerender(<Form as="div" noValidate />);
    expect(container.querySelector("div")?.hasAttribute("novalidate")).toBe(false);
  });
});
