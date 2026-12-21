"use client";

import { Column, Row, Tag, Text } from "@once-ui-system/core";
import {
  Canvas,
  CanvasGraph,
  CanvasItem,
  CanvasPorts,
  type GraphEdge,
  type GraphNode,
  useCanvasDrag,
} from "@once-ui-system/core/canvas";
import { useRef, useState } from "react";

// An AI workflow: drag nodes by their cards, drag from a port to connect,
// select an edge and press Delete. Enter on a port connects from the keyboard.
const START: (GraphNode & { kind: string })[] = [
  {
    id: "input",
    label: "Chat input",
    kind: "Input",
    x: 40,
    y: 120,
    width: 200,
    height: 96,
    ports: [{ id: "message", direction: "out", type: "text", label: "Message", offset: 0.72 }],
  },
  {
    id: "docs",
    label: "Search docs",
    kind: "Tool",
    x: 40,
    y: 300,
    width: 200,
    height: 96,
    ports: [{ id: "results", direction: "out", type: "json", label: "Results", offset: 0.72 }],
  },
  {
    id: "llm",
    label: "Claude",
    kind: "Model",
    x: 360,
    y: 170,
    width: 220,
    height: 140,
    ports: [
      { id: "prompt", direction: "in", type: "text", label: "Prompt", offset: 0.58 },
      { id: "context", direction: "in", type: "json", label: "Context", offset: 0.82 },
      { id: "answer", direction: "out", type: "text", label: "Answer", offset: 0.58 },
    ],
  },
  {
    id: "output",
    label: "Chat output",
    kind: "Output",
    x: 700,
    y: 190,
    width: 200,
    height: 96,
    ports: [{ id: "message", direction: "in", type: "text", label: "Message", offset: 0.72 }],
  },
];

export default function NodeGraphProof() {
  const [nodes, setNodes] = useState(START);
  const [edges, setEdges] = useState<GraphEdge[]>([
    { id: "a", from: { node: "input", port: "message" }, to: { node: "llm", port: "prompt" } },
    {
      id: "b",
      from: { node: "llm", port: "answer" },
      to: { node: "output", port: "message" },
      state: "active",
    },
  ]);
  const [selected, setSelected] = useState<string | null>(null);
  const drag = useRef<ReturnType<typeof useCanvasDrag> | null>(null);

  return (
    <Column fillWidth padding="24" gap="16" style={{ minHeight: "100svh" }}>
      <Text variant="heading-strong-m">Node graph</Text>
      <Canvas height="640px" grid="dots" fit={{ x: 0, y: 80, width: 940, height: 360 }}>
        <Mover drag={drag} />
        <CanvasGraph
          nodes={nodes}
          edges={edges}
          selectedEdge={selected}
          onSelectEdge={setSelected}
          onConnect={(edge) => setEdges((all) => [...all, edge])}
          onDisconnect={(id) => {
            setEdges((all) => all.filter((e) => e.id !== id));
            setSelected(null);
          }}
        >
          {nodes.map((node) => (
            <CanvasItem
              key={node.id}
              x={node.x}
              y={node.y}
              width={node.width}
              height={node.height}
              onPointerDown={(e) => {
                const start = { x: node.x, y: node.y };
                drag.current?.(e, {
                  onMove: ({ delta }) =>
                    setNodes((all) =>
                      all.map((n) =>
                        n.id === node.id ? { ...n, x: start.x + delta.x, y: start.y + delta.y } : n,
                      ),
                    ),
                });
              }}
            >
              <Column
                fill
                background="surface"
                border="neutral-alpha-medium"
                radius="l"
                padding="16"
                gap="8"
                shadow="s"
                style={{ cursor: "grab" }}
              >
                <Row>
                  <Tag size="s">{node.kind}</Tag>
                </Row>
                <Text variant="label-strong-m">{node.label}</Text>
              </Column>
              <CanvasPorts node={node} />
            </CanvasItem>
          ))}
        </CanvasGraph>
      </Canvas>
    </Column>
  );
}

/** useCanvasDrag needs the canvas's context, so it's called from inside. */
function Mover({ drag }: { drag: { current: ReturnType<typeof useCanvasDrag> | null } }) {
  drag.current = useCanvasDrag();
  return null;
}
