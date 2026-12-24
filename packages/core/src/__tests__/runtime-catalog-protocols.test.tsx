import { A2uiSurface } from "@a2ui/react";
import { MessageProcessor } from "@a2ui/web_core";
import { JSONUIProvider, Renderer } from "@json-render/react";
import { act, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  a2uiEventProp,
  a2uiPropName,
  createOnceA2uiCatalog,
  createOnceBasicCatalog,
  ONCE_A2UI_CATALOG_ID,
  onceA2uiCatalog,
  onceA2uiCatalogDocument,
  onceBasicCatalog,
} from "../modules/catalog/a2ui.js";
import { RUNTIME_CATALOG } from "../modules/catalog/index.js";
import {
  createOnceCatalog,
  createOnceComponents,
  createOnceRegistry,
  onceCatalog,
  onceComponentDefinitions,
  oncePrompt,
  onceRegistry,
  validateOnceSpec,
} from "../modules/catalog/json-render.js";
import { registerCatalogMap } from "../modules/catalog/map.js";
import type { CatalogNode } from "../modules/catalog/react.js";
import { AppProviders } from "../test/appProviders.js";

registerCatalogMap();

const names = Object.keys(RUNTIME_CATALOG.components);

const exampleTree = (name: string): CatalogNode => {
  const { example } = RUNTIME_CATALOG.components[name];
  const node: CatalogNode = {
    type: name,
    props: example.props,
    children: example.children?.map((c) => ({ type: c.type, props: c.props })),
  };
  return name === "MapMarkers"
    ? { type: "Map", props: { height: "10rem" }, children: [node] }
    : node;
};

/** A nested tree as a json-render spec: a flat element map. */
function toSpec(root: CatalogNode) {
  const elements: Record<
    string,
    { type: string; props: Record<string, unknown>; children: string[] }
  > = {};
  let n = 0;
  const walk = (node: CatalogNode): string => {
    const key = `e${n++}`;
    elements[key] = { type: node.type, props: node.props ?? {}, children: [] };
    elements[key].children = (node.children ?? []).map(walk);
    return key;
  };
  return { root: walk(root), elements };
}

/** A nested tree as A2UI v1.0 components: ids, children by id, root first. */
function toA2ui(root: CatalogNode) {
  const components: Record<string, unknown>[] = [];
  let n = 0;
  const walk = (node: CatalogNode, id: string): void => {
    const kids = (node.children ?? []).map(() => `c${n++}`);
    components.push({
      id,
      component: node.type,
      ...Object.fromEntries(Object.entries(node.props ?? {}).map(([k, v]) => [a2uiPropName(k), v])),
      ...(RUNTIME_CATALOG.components[node.type]?.children === "many" ? { children: kids } : {}),
    });
    node.children?.forEach((child, i) => {
      walk(child, kids[i]);
    });
  };
  walk(root, "root");
  return components;
}

function surfaceFor(
  components: Record<string, unknown>[],
  dataModel: Record<string, unknown> = {},
  catalogs = [onceA2uiCatalog],
) {
  const actions: Record<string, unknown>[] = [];
  const processor = new MessageProcessor(catalogs as never, (action: unknown) => {
    actions.push(action as Record<string, unknown>);
  });
  processor.processMessages([
    {
      version: "1.0",
      createSurface: { surfaceId: "s", catalogId: (catalogs[0] as { id: string }).id },
    },
    { version: "1.0", updateComponents: { surfaceId: "s", components } },
    { version: "1.0", updateDataModel: { surfaceId: "s", path: "/", value: dataModel } },
  ] as never);
  const surface = [...processor.model.surfacesMap.values()][0];
  return { processor, surface, actions };
}

describe("json-render: the Once UI catalog", () => {
  it("defines every component with Zod props and the shadcn catalog's shape", () => {
    expect(Object.keys(onceComponentDefinitions).sort()).toEqual([...names].sort());
    expect(onceCatalog.componentNames.sort()).toEqual([...names].sort());
    expect(onceComponentDefinitions.Column.slots).toEqual(["default"]);
    expect(onceComponentDefinitions.Button.events).toEqual(["press"]);
  });

  it("accepts every example spec and refuses unknown components and props", () => {
    for (const name of names) {
      const result = onceCatalog.validate(toSpec(exampleTree(name)));
      expect(result.success, `${name}: ${JSON.stringify(result.error?.issues?.slice(0, 2))}`).toBe(
        true,
      );
    }
    const one = (type: string, props: Record<string, unknown>) => ({
      root: "a",
      elements: { a: { type, props, children: [] } },
    });
    expect(onceCatalog.validate(one("Script", {})).success).toBe(false);
    // json-render's validate checks structure, not each element's props: validateOnceSpec does.
    for (const name of names)
      expect(validateOnceSpec(toSpec(exampleTree(name))).issues, name).toEqual([]);
    expect(validateOnceSpec(one("Button", { label: "x", href: "javascript:alert(1)" })).ok).toBe(
      false,
    );
    expect(validateOnceSpec(one("Button", { label: "x", variant: "huge" })).ok).toBe(false);
    expect(validateOnceSpec(one("Button", { label: "x", onClick: "alert(1)" })).ok).toBe(false);
    expect(validateOnceSpec(one("Script", {})).ok).toBe(false);
    expect(validateOnceSpec(one("Button", { label: { $state: "/label" } })).ok).toBe(true);
  });

  it("refuses a function where the catalog wants data", () => {
    expect(
      onceComponentDefinitions.Button.props.safeParse({ label: "x", onClick: () => {} }).success,
    ).toBe(false);
    expect(onceComponentDefinitions.Button.props.safeParse({ label: () => "x" }).success).toBe(
      false,
    );
    expect(
      onceComponentDefinitions.Button.props.safeParse({ label: "x", href: "javascript:alert(1)" })
        .success,
    ).toBe(false);
  });

  it("puts Once UI's quality rules in json-render's prompt", () => {
    const prompt = oncePrompt();
    expect(prompt).toContain("StatTiles");
    expect(prompt).toContain("One primary Button per screen");
    expect(createOnceCatalog({ components: ["Column", "Text"] }).componentNames.sort()).toEqual([
      "Column",
      "Text",
    ]);
  });

  it("renders every example through the registry", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const name of names) {
      const { container, unmount } = render(
        <AppProviders>
          <JSONUIProvider registry={onceRegistry}>
            <Renderer spec={toSpec(exampleTree(name)) as never} registry={onceRegistry} />
          </JSONUIProvider>
        </AppProviders>,
      );
      expect(container.firstChild, name).not.toBeNull();
      unmount();
    }
    expect(errors.mock.calls.filter((c) => !String(c[0]).includes("not wrapped in act"))).toEqual(
      [],
    );
    errors.mockRestore();
  });

  it("wires press to an action and two-way binds a field to state", async () => {
    const submit = vi.fn();
    const changes: unknown[] = [];
    const spec = {
      root: "col",
      elements: {
        col: { type: "Column", props: { gap: "8" }, children: ["name", "save", "unknown"] },
        name: {
          type: "Input",
          props: { label: "Name", value: { $bindState: "/form/name" } },
          children: [],
        },
        save: {
          type: "Button",
          props: { label: "Save" },
          on: { press: { action: "submit", params: { name: { $state: "/form/name" } } } },
          children: [],
        },
        unknown: { type: "Script", props: {}, children: [] },
      },
    };
    const { getByRole, getByLabelText, container } = render(
      <AppProviders>
        <JSONUIProvider
          registry={onceRegistry}
          initialState={{ form: { name: "Ada" } }}
          handlers={{ submit }}
          onStateChange={(c) => changes.push(...c)}
        >
          <Renderer spec={spec as never} registry={onceRegistry} />
        </JSONUIProvider>
      </AppProviders>,
    );
    expect((getByLabelText("Name") as HTMLInputElement).value).toBe("Ada");
    await act(async () => getByRole("button", { name: "Save" }).click());
    expect(submit).toHaveBeenCalledWith({ name: "Ada" });
    expect(container.querySelector("script")).toBeNull();
  });
});

describe("A2UI: the Once UI catalog", () => {
  it("publishes a v1.0 catalog document with every component", () => {
    const doc = onceA2uiCatalogDocument() as {
      catalogId: string;
      protocolVersion: string;
      components: Record<
        string,
        { properties: Record<string, { $ref?: string }>; [key: string]: unknown }
      >;
    };
    expect(doc.catalogId).toBe(ONCE_A2UI_CATALOG_ID);
    expect(doc.protocolVersion).toBe("1.0");
    expect(Object.keys(doc.components).sort()).toEqual([...names].sort());
    expect(doc.components.Button.properties.action.$ref).toBe("common_types.json#/$defs/Action");
    expect(doc.components.Heading.properties.text.$ref).toBe(
      "common_types.json#/$defs/DynamicString",
    );
    expect(doc.components.Column.properties.children.$ref).toBe(
      "common_types.json#/$defs/ChildList",
    );
    expect(doc.components.MapMarkers.allowedParents).toEqual(["Map"]);
    expect(JSON.parse(JSON.stringify(doc))).toEqual(doc);
  });

  it("renders every example on a surface", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const name of names) {
      const { surface } = surfaceFor(toA2ui(exampleTree(name)));
      const { container, unmount } = render(
        <AppProviders>
          <A2uiSurface surface={surface as never} />
        </AppProviders>,
      );
      // jsdom has no WebGL, so a Map stops before its markers mount.
      const host = name === "MapMarkers" ? "map" : name.toLowerCase();
      await waitFor(() =>
        expect(container.querySelector(`a2ui-react-${host}`), name).not.toBeNull(),
      );
      unmount();
    }
    expect(errors.mock.calls.filter((c) => !String(c[0]).includes("not wrapped in act"))).toEqual(
      [],
    );
    errors.mockRestore();
  });

  it("binds data, fires actions and refuses props the catalog does not have", async () => {
    const { surface, actions, processor } = surfaceFor(
      [
        { id: "root", component: "Column", gap: "16", children: ["title", "tiles", "table", "go"] },
        { id: "title", component: "Heading", text: { "@path": "/title" } },
        { id: "tiles", component: "StatTiles", columns: 2, children: ["t1"] },
        { id: "t1", component: "StatTile", label: "Revenue", value: { "@path": "/revenue" } },
        {
          id: "table",
          component: "Table",
          ariaLabel: "Orders",
          columns: [{ key: "id", header: "Order" }],
          rows: { "@path": "/orders" },
        },
        {
          id: "go",
          component: "Button",
          label: "Refresh",
          action: { event: { name: "refresh", context: { scope: "all" } } },
        },
      ],
      { title: "Sales", revenue: "€48.2k", orders: [{ id: "A-1" }, { id: "A-2" }] },
    );
    const { container, getByRole } = render(
      <AppProviders>
        <A2uiSurface surface={surface as never} />
      </AppProviders>,
    );
    await waitFor(() => expect(container.textContent).toContain("Sales"));
    expect(container.textContent).toContain("€48.2k");
    expect(container.textContent).toContain("A-2");
    await act(async () => getByRole("button", { name: "Refresh" }).click());
    expect(actions[0]).toMatchObject({
      name: "refresh",
      sourceComponentId: "go",
      context: { scope: "all" },
    });

    expect(() =>
      processor.processMessages([
        {
          version: "1.0",
          updateComponents: {
            surfaceId: "s",
            components: [{ id: "title", component: "Heading", text: "x", onClick: "alert(1)" }],
          },
        },
      ] as never),
    ).toThrow(/onClick/);
    expect(() =>
      processor.processMessages([
        {
          version: "1.0",
          updateComponents: {
            surfaceId: "s",
            components: [
              { id: "x", component: "Button", label: "x", style: { position: "fixed" } },
            ],
          },
        },
      ] as never),
    ).toThrow(/style/);
  });

  it("renders nothing for a component type the catalog does not have", async () => {
    const { surface } = surfaceFor([
      { id: "root", component: "Column", children: ["evil", "ok"] },
      { id: "evil", component: "Script", src: "https://evil.example/x.js" },
      { id: "ok", component: "Text", text: "kept" },
    ]);
    const { container } = render(
      <AppProviders>
        <A2uiSurface surface={surface as never} />
      </AppProviders>,
    );
    await waitFor(() => expect(container.textContent).toBe("kept"));
    expect(container.querySelector("script")).toBeNull();
  });

  it("names events after A2UI's action prop", () => {
    expect(a2uiEventProp("press")).toBe("action");
    expect(a2uiEventProp("change")).toBe("changeAction");
  });
});

describe("A2UI: the basic catalog drawn with Once UI", () => {
  it("renders the standard components from a basic-catalog payload", async () => {
    const { surface, actions } = surfaceFor(
      [
        { id: "root", component: "Column", children: ["card", "field", "pick", "send"] },
        { id: "card", component: "Card", child: "hello" },
        { id: "hello", component: "Text", text: { "@path": "/greeting" } },
        { id: "field", component: "TextField", label: "Email", value: { "@path": "/email" } },
        {
          id: "pick",
          component: "ChoicePicker",
          label: "Plan",
          options: [
            { label: "Monthly", value: "m" },
            { label: "Yearly", value: "y" },
          ],
          value: { "@path": "/plan" },
        },
        {
          id: "send",
          component: "Button",
          child: "sendLabel",
          variant: "primary",
          action: { event: { name: "send" } },
        },
        { id: "sendLabel", component: "Text", text: "Send" },
      ],
      { greeting: "Hello from A2UI", email: "ada@example.com", plan: ["y"] },
      [onceBasicCatalog],
    );
    const { container, getByRole, getByLabelText } = render(
      <AppProviders>
        <A2uiSurface surface={surface as never} />
      </AppProviders>,
    );
    await waitFor(() => expect(container.textContent).toContain("Hello from A2UI"));
    expect((getByLabelText("Email") as HTMLInputElement).value).toBe("ada@example.com");
    expect(getByRole("radio", { name: "Yearly" })).toBeChecked();
    await act(async () => getByRole("button", { name: "Send" }).click());
    expect(actions[0]).toMatchObject({ name: "send" });
  });
});

describe("images on other sites, in each protocol", () => {
  const remote = "https://cdn.example/a.png";
  const accept = { allowImage: (src: string) => src.startsWith("https://cdn.example/") };
  const basic = [
    { id: "root", component: "Column", children: ["i", "a", "v", "s", "t"] },
    { id: "i", component: "Image", url: remote },
    { id: "a", component: "Image", url: remote, variant: "avatar" },
    { id: "v", component: "Video", url: "https://cdn.example/v.mp4" },
    { id: "s", component: "AudioPlayer", url: "https://cdn.example/s.mp3" },
    { id: "t", component: "Text", text: "kept" },
  ];
  const once = [
    { id: "root", component: "Column", children: ["m", "t"] },
    { id: "m", component: "Media", src: remote, alt: "chart" },
    { id: "t", component: "Text", text: "kept" },
  ];
  const drawA2ui = async (components: typeof basic, catalog: unknown) => {
    const { surface } = surfaceFor(components, {}, [catalog as never]);
    const { container } = render(
      <AppProviders>
        <A2uiSurface surface={surface as never} />
      </AppProviders>,
    );
    await waitFor(() => expect(container.textContent).toContain("kept"));
    return container.innerHTML;
  };
  const drawJson = (registry: typeof onceRegistry) => {
    const spec = toSpec({ type: "Media", props: { src: remote, alt: "chart" } });
    return render(
      <AppProviders>
        <JSONUIProvider registry={registry}>
          <Renderer spec={spec as never} registry={registry} />
        </JSONUIProvider>
      </AppProviders>,
    ).container.innerHTML;
  };

  it("json-render", () => {
    expect(drawJson(onceRegistry)).not.toContain("cdn.example");
    expect(drawJson(createOnceRegistry(onceCatalog, createOnceComponents(accept)))).toContain(
      "cdn.example",
    );
  });

  it("A2UI, Once UI's catalog", async () => {
    expect(await drawA2ui(once as never, onceA2uiCatalog)).not.toContain("cdn.example");
    expect(await drawA2ui(once as never, createOnceA2uiCatalog(accept))).toContain("cdn.example");
  });

  it("A2UI, the basic catalog: images, video and audio", async () => {
    expect(await drawA2ui(basic, onceBasicCatalog)).not.toContain("cdn.example");
    const html = await drawA2ui(basic, createOnceBasicCatalog(accept));
    for (const file of ["a.png", "v.mp4", "s.mp3"]) expect(html).toContain(file);
  });
});
