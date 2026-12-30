import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/Button";
import { NumberInput } from "../components/NumberInput";
import { LayoutProvider } from "../contexts/LayoutProvider";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "__tests__") return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return entry.name.endsWith(".tsx") ? [path] : [];
  });

/** `<Button …>` and `<IconButton …>` that have an onClick and neither a type nor an href. */
const untyped = (source: string) => {
  const found: number[] = [];
  for (const match of source.matchAll(/<(?:Button|IconButton)(?=\s)/g)) {
    let end = match.index + match[0].length;
    for (let depth = 0; end < source.length; end++) {
      if (source[end] === "{") depth++;
      else if (source[end] === "}") depth--;
      else if (source[end] === ">" && depth === 0 && source[end - 1] !== "=") break;
    }
    const tag = source.slice(match.index, end);
    const line = source.slice(source.lastIndexOf("\n", match.index) + 1, match.index);
    if (/^\s*(\*|\/\/|\/\*)/.test(line)) continue;
    if (tag.includes("onClick") && !/\btype=/.test(tag) && !tag.includes("href="))
      found.push(source.slice(0, match.index).split("\n").length);
  }
  return found;
};

describe("buttons inside a form", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("gives every button core and blocks draw a type, so none submits the app's form", () => {
    const root = join(__dirname, "../../..");
    const missing = ["core/src", "blocks/src"].flatMap((dir) =>
      sources(join(root, dir)).flatMap((file) =>
        untyped(readFileSync(file, "utf8")).map((line) => `${relative(root, file)}:${line}`),
      ),
    );
    expect(missing).toEqual([]);
  });

  it("does not submit the form from a NumberInput's steppers", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <NumberInput id="seats" label="Seats" value={2} onChange={() => {}} />
      </form>,
      { wrapper: wrap },
    );
    for (const stepper of screen.getAllByRole("button", { hidden: true }))
      await userEvent.click(stepper);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("warns in development about an onClick without a type in a form, and only there", () => {
    vi.stubEnv("NODE_ENV", "development");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <>
        <Button onClick={() => {}}>Outside</Button>
        <form>
          <Button type="button" onClick={() => {}}>
            Typed
          </Button>
        </form>
      </>,
      { wrapper: wrap },
    );
    const about = () => warn.mock.calls.filter((c) => String(c[0]).includes("also submits"));
    expect(about()).toHaveLength(0);
    render(
      <form>
        <Button onClick={() => {}}>Forgot password?</Button>
      </form>,
      { wrapper: wrap },
    );
    expect(about()).toHaveLength(1);
  });
});
