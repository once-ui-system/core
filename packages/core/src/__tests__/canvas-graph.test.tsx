import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Canvas,
  CanvasGraph,
  CanvasItem,
  CanvasPorts,
  defaultCanConnect,
  edgePath,
  type GraphEdge,
  type GraphNode,
  graphBounds,
  portPoint,
  routePath,
} from "../modules/canvas/index";

const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);

const prompt: GraphNode = {
  id: "prompt",
  label: "Prompt",
  x: 0,
  y: 0,
  width: 200,
  height: 100,
  ports: [{ id: "text", direction: "out", type: "text", label: "Text" }],
};
const llm: GraphNode = {
  id: "llm",
  label: "LLM",
  x: 400,
  y: 0,
  width: 200,
  height: 120,
  ports: [
    { id: "prompt", direction: "in", type: "text", label: "Prompt" },
    { id: "image", direction: "in", type: "image", label: "Image" },
    { id: "answer", direction: "out", type: "text", label: "Answer" },
  ],
};
const nodes = [prompt, llm];

describe("port geometry", () => {
  it("puts in ports on the left and out ports on the right, spread evenly", () => {
    const out = portPoint(prompt, "text");
    near(out?.x ?? 0, 200);
    near(out?.y ?? 0, 50);
    expect(out?.normal).toEqual({ x: 1, y: 0 });
    // Two in ports on the left: a third and two thirds of the way down.
    near(portPoint(llm, "prompt")?.y ?? 0, 40);
    near(portPoint(llm, "image")?.y ?? 0, 80);
    near(portPoint(llm, "prompt")?.x ?? 0, 400);
  });

  it("turns ports with their node", () => {
    const turned: GraphNode = { ...prompt, rotation: 90 };
    const p = portPoint(turned, "text");
    // The right side's middle turns to the bottom's middle around the centre (100, 50).
    near(p?.x ?? 0, 100);
    near(p?.y ?? 0, 150);
    near(p?.normal.x ?? 1, 0);
    near(p?.normal.y ?? 0, 1);
  });

  it("honours side and offset", () => {
    const node: GraphNode = {
      ...prompt,
      ports: [{ id: "top", direction: "in", side: "top", offset: 0.25 }],
    };
    const p = portPoint(node, "top");
    near(p?.x ?? 0, 50);
    near(p?.y ?? 1, 0);
    expect(p?.normal).toEqual({ x: 0, y: -1 });
    expect(portPoint(node, "missing")).toBeNull();
  });

  it("draws curves, steps and straight lines between ports", () => {
    const a = { x: 0, y: 0, normal: { x: 1, y: 0 } };
    const b = { x: 100, y: 50, normal: { x: -1, y: 0 } };
    expect(routePath(a, b, "straight")).toBe("M 0 0 L 100 50");
    expect(routePath(a, b, "curve")).toMatch(/^M 0 0 C 50\.31 0 49\.69 50 100 50$/);
    expect(routePath(a, b, "step")).toBe("M 0 0 L 16 0 L 50 0 L 50 50 L 84 50 L 100 50");
    const edge: GraphEdge = {
      id: "e",
      from: { node: "prompt", port: "text" },
      to: { node: "llm", port: "prompt" },
    };
    expect(edgePath(edge, nodes)).toMatch(/^M 200 50 C/);
    expect(edgePath({ ...edge, to: { node: "gone", port: "x" } }, nodes)).toBeNull();
    expect(graphBounds(nodes)).toEqual({ x: 0, y: 0, width: 600, height: 120 });
    expect(graphBounds([])).toBeNull();
  });
});

describe("defaultCanConnect", () => {
  const from = { node: "prompt", port: "text" };
  it("takes out to in of the same type", () => {
    expect(defaultCanConnect({ from, to: { node: "llm", port: "prompt" }, nodes, edges: [] })).toBe(
      true,
    );
  });
  it("refuses another type, a reversed pair and a loop", () => {
    expect(defaultCanConnect({ from, to: { node: "llm", port: "image" }, nodes, edges: [] })).toBe(
      false,
    );
    expect(
      defaultCanConnect({ from: { node: "llm", port: "prompt" }, to: from, nodes, edges: [] }),
    ).toBe(false);
    expect(
      defaultCanConnect({
        from: { node: "llm", port: "answer" },
        to: { node: "llm", port: "prompt" },
        nodes,
        edges: [],
      }),
    ).toBe(false);
  });
  it("keeps a single in port to one edge", () => {
    const edges: GraphEdge[] = [
      { id: "e", from: { node: "llm", port: "answer" }, to: { node: "llm", port: "prompt" } },
    ];
    expect(defaultCanConnect({ from, to: { node: "llm", port: "prompt" }, nodes, edges })).toBe(
      false,
    );
  });
});

function Graph({
  onConnect,
  onDisconnect,
  initial = [],
}: {
  onConnect?: (e: GraphEdge) => void;
  onDisconnect?: (id: string) => void;
  initial?: GraphEdge[];
}) {
  const [edges, setEdges] = useState<GraphEdge[]>(initial);
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <Canvas height="400px">
      <CanvasGraph
        nodes={nodes}
        edges={edges}
        selectedEdge={selected}
        onSelectEdge={setSelected}
        onConnect={(edge) => {
          onConnect?.(edge);
          setEdges((all) => [...all, edge]);
        }}
        onDisconnect={(id) => {
          onDisconnect?.(id);
          setEdges((all) => all.filter((e) => e.id !== id));
        }}
      >
        {nodes.map((node) => (
          <CanvasItem key={node.id} x={node.x} y={node.y} width={node.width} height={node.height}>
            <CanvasPorts node={node} />
          </CanvasItem>
        ))}
      </CanvasGraph>
    </Canvas>
  );
}

describe("CanvasGraph", () => {
  it("names each port and draws a focusable edge", () => {
    render(
      <Graph
        initial={[
          { id: "e1", from: { node: "prompt", port: "text" }, to: { node: "llm", port: "prompt" } },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Prompt Text" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "LLM Image" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Edge from Prompt Text to LLM Prompt" }),
    ).toBeTruthy();
  });

  it("connects from the keyboard: Enter, an arrow, Enter", () => {
    const onConnect = vi.fn();
    render(<Graph onConnect={onConnect} />);
    const port = screen.getByRole("button", { name: "Prompt Text" });
    act(() => {
      port.focus();
    });
    fireEvent.keyDown(port, { key: "Enter" });
    // The only text in port is chosen first; the image port is closed.
    expect(screen.getByRole("button", { name: "LLM Prompt" }).getAttribute("data-port-state")).toBe(
      "target",
    );
    expect(screen.getByRole("button", { name: "LLM Image" }).getAttribute("data-port-state")).toBe(
      "closed",
    );
    fireEvent.keyDown(port, { key: "ArrowDown" });
    fireEvent.keyDown(port, { key: "Enter" });
    expect(onConnect).toHaveBeenCalledWith({
      id: "prompt.text->llm.prompt",
      from: { node: "prompt", port: "text" },
      to: { node: "llm", port: "prompt" },
    });
    expect(screen.getByText("Connected Prompt Text to LLM Prompt")).toBeTruthy();
  });

  it("cancels with Escape", () => {
    const onConnect = vi.fn();
    render(<Graph onConnect={onConnect} />);
    const port = screen.getByRole("button", { name: "Prompt Text" });
    fireEvent.keyDown(port, { key: "Enter" });
    fireEvent.keyDown(port, { key: "Escape" });
    expect(onConnect).not.toHaveBeenCalled();
    expect(screen.getByText("Connection cancelled")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "LLM Prompt" }).getAttribute("data-port-state"),
    ).toBeNull();
  });

  it("deletes a selected edge with Delete", () => {
    const onDisconnect = vi.fn();
    render(
      <Graph
        onDisconnect={onDisconnect}
        initial={[
          { id: "e1", from: { node: "prompt", port: "text" }, to: { node: "llm", port: "prompt" } },
        ]}
      />,
    );
    const edge = screen.getByRole("button", { name: /^Edge from/ });
    act(() => {
      edge.focus();
    });
    expect(edge.getAttribute("aria-pressed")).toBe("true");
    fireEvent.keyDown(edge, { key: "Delete" });
    expect(onDisconnect).toHaveBeenCalledWith("e1");
    expect(screen.queryByRole("button", { name: /^Edge from/ })).toBeNull();
  });
});
