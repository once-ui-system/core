import { createRequire } from "node:module";
import { act, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  catalogPrompt,
  isSafeUrl,
  RUNTIME_CATALOG,
  sanitizeProps,
} from "../modules/catalog/index.js";
import { registerCatalogMap } from "../modules/catalog/map.js";
import {
  type CatalogIssue,
  type CatalogNode,
  CatalogRenderer,
  catalogViews,
} from "../modules/catalog/react.js";
import type { JsonSchema } from "../modules/catalog/types.js";
import { AppProviders } from "../test/appProviders.js";

registerCatalogMap();

const require = createRequire(import.meta.url);
const generator = require("../../scripts/generate-runtime-catalog.cjs") as {
  build: () => typeof RUNTIME_CATALOG;
};

const names = Object.keys(RUNTIME_CATALOG.components);

const wrapper = AppProviders;

/** Every `$ref` in a schema, recursively. */
function refsOf(schema: JsonSchema, out = new Set<string>()): Set<string> {
  if (schema.$ref) out.add(schema.$ref);
  for (const s of schema.anyOf ?? []) refsOf(s, out);
  if (schema.items) refsOf(schema.items, out);
  for (const s of Object.values(schema.properties ?? {})) refsOf(s, out);
  if (typeof schema.additionalProperties === "object") refsOf(schema.additionalProperties, out);
  return out;
}

describe("runtime catalog: the description", () => {
  it("is what the generator makes from the current spec", () => {
    expect(JSON.parse(JSON.stringify(generator.build()))).toEqual(
      JSON.parse(JSON.stringify(RUNTIME_CATALOG)),
    );
  });

  it("holds a curated set of 40 to 60 components, each with a view", () => {
    expect(names.length).toBeGreaterThanOrEqual(40);
    expect(names.length).toBeLessThanOrEqual(60);
    expect(Object.keys(catalogViews).sort()).toEqual([...names].sort());
  });

  it("is plain JSON: every schema serialises and every $ref resolves", () => {
    const json = JSON.parse(JSON.stringify(RUNTIME_CATALOG));
    expect(json).toEqual(RUNTIME_CATALOG);
    for (const name of names) {
      const c = RUNTIME_CATALOG.components[name];
      expect(c.description.length, name).toBeGreaterThan(10);
      expect(c.props.additionalProperties, name).toBe(false);
      for (const required of c.props.required ?? [])
        expect(c.props.properties, name).toHaveProperty(required);
      for (const ref of refsOf(c.props)) {
        expect(RUNTIME_CATALOG.$defs, `${name} ${ref}`).toHaveProperty(ref.replace("#/$defs/", ""));
      }
    }
  });

  it("offers no prop that takes a function, an element or styles", () => {
    const banned =
      /^(on(?!Background$|Solid$)[A-Z]|style$|className$|dangerouslySetInnerHTML$|ref$|render|as$)/;
    for (const name of names) {
      const props = Object.keys(RUNTIME_CATALOG.components[name].props.properties);
      // Heading's `as` is the heading level, an enum of h1–h6.
      const offending = props.filter((p) => banned.test(p) && !(name === "Heading" && p === "as"));
      expect(offending, name).toEqual([]);
    }
  });

  it("accepts every example as it stands", () => {
    for (const name of names) {
      const { example } = RUNTIME_CATALOG.components[name];
      const checked = sanitizeProps(name, example.props);
      expect(checked.issues, name).toEqual([]);
      expect(checked.ok, name).toBe(true);
      for (const child of example.children ?? []) {
        expect(sanitizeProps(child.type, child.props).issues, `${name} > ${child.type}`).toEqual(
          [],
        );
      }
    }
  });

  it("writes a prompt with every component, the icons and the rules", () => {
    const prompt = catalogPrompt();
    for (const name of names) expect(prompt).toContain(`- ${name}: `);
    expect(prompt).toContain("sparkle");
    expect(prompt).toContain("One primary Button per screen");
  });
});

describe("runtime catalog: what an agent may not send", () => {
  it("drops functions, unknown props and styling escape hatches", () => {
    const checked = sanitizeProps("Button", {
      label: "Pay",
      onClick: () => {},
      style: { position: "fixed" },
      className: "x",
      dangerouslySetInnerHTML: { __html: "<img onerror=alert(1)>" },
    });
    expect(checked.ok).toBe(true);
    expect(checked.props).toEqual({ label: "Pay" });
    expect(checked.issues.map((i) => i.path).sort()).toEqual([
      "className",
      "dangerouslySetInnerHTML",
      "onClick",
      "style",
    ]);
  });

  it("drops functions and class instances nested in data", () => {
    const checked = sanitizeProps("Table", {
      "aria-label": "T",
      columns: [{ key: "a", header: "A", cell: () => "x" }],
      rows: [{ a: "1" }, { a: () => "boom" }, { a: new Date() }],
    });
    expect(checked.props.columns).toEqual([{ key: "a", header: "A" }]);
    expect(checked.props.rows).toEqual([{ a: "1" }, {}, {}]);
  });

  it("refuses unsafe URLs", () => {
    for (const bad of [
      "javascript:alert(1)",
      " JAVASCRIPT:alert(1)",
      "data:text/html,x",
      "vbscript:x",
      "//evil.example",
      "java\tscript:x",
    ]) {
      expect(isSafeUrl(bad), bad).toBe(false);
      expect(sanitizeProps("Button", { label: "x", href: bad }).props.href, bad).toBeUndefined();
    }
    for (const good of [
      "https://once-ui.com",
      "/pricing",
      "#top",
      "?q=1",
      "mailto:a@b.co",
      "tel:+3612345678",
      "report",
    ]) {
      expect(isSafeUrl(good), good).toBe(true);
    }
  });

  it("refuses values outside an enum and coerces a number that names one", () => {
    const checked = sanitizeProps("Grid", { columns: 3, gap: "7", radius: "huge" });
    expect(checked.props).toEqual({ columns: "3" });
    expect(checked.issues.map((i) => i.path).sort()).toEqual(["gap", "radius"]);
  });

  it("does not render an element missing a required prop, or an unknown type", () => {
    const issues: CatalogIssue[] = [];
    const { container } = render(
      <CatalogRenderer
        node={{
          type: "Column",
          children: [
            { type: "Script", props: { src: "https://evil.example/x.js" } },
            { type: "Heading", props: {} },
            { type: "Text", props: { text: "kept" } },
          ],
        }}
        onIssue={(issue) => issues.push(issue)}
      />,
      { wrapper },
    );
    expect(container.textContent).toBe("kept");
    expect(container.querySelector("script")).toBeNull();
    expect(issues.map((i) => `${i.type}:${i.message}`)).toEqual([
      "Script:is not a component in the catalog",
      "Heading:is required",
    ]);
  });

  it("drops a child that may not sit in its parent", () => {
    const issues: CatalogIssue[] = [];
    render(
      <CatalogRenderer
        node={{ type: "StatTiles", children: [{ type: "Button", props: { label: "x" } }] }}
        onIssue={(issue) => issues.push(issue)}
      />,
      { wrapper },
    );
    expect(issues[0]?.message).toBe("may not sit inside StatTiles");
  });

  it("cuts off trees deeper than the limit", () => {
    let node: CatalogNode = { type: "Text", props: { text: "deep" } };
    for (let i = 0; i < 40; i++) node = { type: "Column", children: [node] };
    const { container } = render(<CatalogRenderer node={node} maxDepth={10} />, { wrapper });
    expect(container.textContent).toBe("");
  });

  it("renders text as text, never as HTML", () => {
    const { container } = render(
      <CatalogRenderer node={{ type: "Text", props: { text: "<img src=x onerror=alert(1)>" } }} />,
      { wrapper },
    );
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe("<img src=x onerror=alert(1)>");
  });

  describe("images on other sites", () => {
    const remote = "https://evil.example/a.png?d=secret";
    const nodes: CatalogNode[] = [
      { type: "Media", props: { src: remote, alt: "chart" } },
      { type: "Avatar", props: { src: remote } },
      { type: "AvatarGroup", props: { avatars: [{ src: remote }, { value: "AB" }] } },
      { type: "User", props: { name: "Ada", avatar: { src: remote } } },
    ];

    it.each(nodes)("$type does not load one, and reports it", (node) => {
      const issues: { message: string }[] = [];
      const { container } = render(
        <CatalogRenderer node={node} onIssue={(issue) => issues.push(issue)} />,
        { wrapper },
      );
      expect(container.innerHTML).not.toContain("evil.example");
      expect(issues.map((i) => i.message)).toContain("is not an image `allowImage` accepts");
    });

    it.each(nodes)("$type loads one that allowImage accepts", (node) => {
      const { container } = render(
        <CatalogRenderer
          node={node}
          allowImage={(src) => new URL(src).hostname === "evil.example"}
        />,
        { wrapper },
      );
      expect(container.innerHTML).toContain("evil.example");
    });

    it("loads the app's own, and leaves links alone", () => {
      const { container } = render(
        <CatalogRenderer
          node={{
            type: "Column",
            children: [
              { type: "Media", props: { src: "/images/a.png", alt: "own" } },
              { type: "SmartLink", props: { text: "Docs", href: "https://example.com/?q=1" } },
            ],
          }}
        />,
        { wrapper },
      );
      expect(container.innerHTML).toContain("a.png");
      expect(container.querySelector("a")?.getAttribute("href")).toBe("https://example.com/?q=1");
    });
  });
});

describe("runtime catalog: every component renders its example", () => {
  for (const name of names) {
    it(name, () => {
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      const issues: CatalogIssue[] = [];
      const { example } = RUNTIME_CATALOG.components[name];
      const node: CatalogNode = {
        type: name,
        props: example.props,
        children: example.children?.map((c) => ({ type: c.type, props: c.props })),
      };
      const tree: CatalogNode =
        name === "MapMarkers"
          ? { type: "Map", props: { height: "10rem" }, children: [node] }
          : node;
      const { container } = render(
        <CatalogRenderer node={tree} onIssue={(i) => issues.push(i)} />,
        { wrapper },
      );
      expect(issues).toEqual([]);
      expect(container.firstChild, name).not.toBeNull();
      expect(errors.mock.calls.filter((c) => !String(c[0]).includes("not wrapped in act"))).toEqual(
        [],
      );
      errors.mockRestore();
    });
  }
});

describe("runtime catalog: events", () => {
  it("fires press with the element's path, and change on a bound input", async () => {
    const events: string[] = [];
    const { getByRole } = render(
      <CatalogRenderer
        node={{
          type: "Column",
          children: [
            { type: "Button", props: { label: "Go" } },
            { type: "Switch", props: { label: "On" } },
          ],
        }}
        onEvent={(event, path) => events.push(`${event}@${path}`)}
      />,
      { wrapper },
    );
    await act(async () => getByRole("button", { name: "Go" }).click());
    await act(async () => getByRole("switch").click());
    expect(events).toEqual(["press@root.0", "change@root.1"]);
  });
});
