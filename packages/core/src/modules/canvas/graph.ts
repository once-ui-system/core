import {
  type CanvasPoint,
  type CanvasRect,
  rectCenter,
  rectsBounds,
  rotatePoint,
} from "./geometry.js";

/** The side of a node a port sits on. */
export type PortSide = "top" | "right" | "bottom" | "left";

/** A point on a node where edges start or end. */
export interface GraphPort {
  /** Unique within its node. */
  id: string;
  /** Edges leave from `out` ports and arrive at `in` ports. */
  direction: "in" | "out";
  /** Default: `left` for in ports, `right` for out ports. */
  side?: PortSide;
  /** 0 to 1 along the side. Default: the side's ports spread evenly. */
  offset?: number;
  /** An in port takes only an out port of the same type, or any when either is unset. */
  type?: string;
  /** Shown beside the dot, and the port's accessible name. */
  label?: string;
  /** Whether the port holds more than one edge. Default: out ports yes, in ports no. */
  multiple?: boolean;
}

/** A node of the graph, placed like a `CanvasItem`. Any other fields are the app's own. */
export interface GraphNode extends CanvasRect {
  id: string;
  /** A name for screen readers and announcements. Default: the id. */
  label?: string;
  ports: GraphPort[];
}

/** One end of an edge. */
export interface GraphEnd {
  node: string;
  port: string;
}

/** A connection from an out port to an in port. */
export interface GraphEdge {
  id: string;
  from: GraphEnd;
  to: GraphEnd;
  label?: string;
  /** `active` animates a flow along the edge, `error` draws it in the danger colour. */
  state?: "idle" | "active" | "error";
}

/** How an edge is drawn between its ports. */
export type EdgeRoute = "curve" | "step" | "straight";

/** A port's place in world units and the direction an edge leaves it. */
export interface PortPoint extends CanvasPoint {
  normal: CanvasPoint;
}

const NORMALS: Record<PortSide, CanvasPoint> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

/** The side a port sits on, with its default. */
export function portSide(port: GraphPort): PortSide {
  return port.side ?? (port.direction === "in" ? "left" : "right");
}

/** Where along its side (0 to 1) a port sits. */
export function portOffset(node: GraphNode, port: GraphPort): number {
  if (port.offset !== undefined) return Math.min(1, Math.max(0, port.offset));
  const side = portSide(port);
  const same = node.ports.filter((p) => portSide(p) === side);
  const index = same.indexOf(port);
  return (index + 1) / (same.length + 1);
}

/** A port's world point and outward normal, turned with its node. Null when the node has no such port. */
export function portPoint(node: GraphNode, portId: string): PortPoint | null {
  const port = node.ports.find((p) => p.id === portId);
  if (!port) return null;
  const side = portSide(port);
  const t = portOffset(node, port);
  const local: CanvasPoint =
    side === "left"
      ? { x: node.x, y: node.y + node.height * t }
      : side === "right"
        ? { x: node.x + node.width, y: node.y + node.height * t }
        : side === "top"
          ? { x: node.x + node.width * t, y: node.y }
          : { x: node.x + node.width * t, y: node.y + node.height };
  const rotation = node.rotation ?? 0;
  const point = rotatePoint(local, rotation, rectCenter(node));
  const normal = rotatePoint(NORMALS[side], rotation);
  return { x: point.x, y: point.y, normal };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

/** An SVG path `d` from one port point to another. */
export function routePath(a: PortPoint, b: PortPoint, route: EdgeRoute = "curve"): string {
  if (route === "straight") return `M ${round(a.x)} ${round(a.y)} L ${round(b.x)} ${round(b.y)}`;
  if (route === "step") {
    const lead = 16;
    const a1 = { x: a.x + a.normal.x * lead, y: a.y + a.normal.y * lead };
    const b1 = { x: b.x + b.normal.x * lead, y: b.y + b.normal.y * lead };
    const horizontal = Math.abs(a.normal.x) >= Math.abs(a.normal.y);
    const mid = horizontal
      ? [
          { x: (a1.x + b1.x) / 2, y: a1.y },
          { x: (a1.x + b1.x) / 2, y: b1.y },
        ]
      : [
          { x: a1.x, y: (a1.y + b1.y) / 2 },
          { x: b1.x, y: (a1.y + b1.y) / 2 },
        ];
    return [a, a1, ...mid, b1, b]
      .map((p, i) => `${i === 0 ? "M" : "L"} ${round(p.x)} ${round(p.y)}`)
      .join(" ");
  }
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const reach = Math.min(160, Math.max(32, distance * 0.45));
  const c1 = { x: a.x + a.normal.x * reach, y: a.y + a.normal.y * reach };
  const c2 = { x: b.x + b.normal.x * reach, y: b.y + b.normal.y * reach };
  return `M ${round(a.x)} ${round(a.y)} C ${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(b.x)} ${round(b.y)}`;
}

/** An edge's SVG path, or null when either end is missing. */
export function edgePath(
  edge: GraphEdge,
  nodes: GraphNode[],
  route: EdgeRoute = "curve",
): string | null {
  const from = nodes.find((n) => n.id === edge.from.node);
  const to = nodes.find((n) => n.id === edge.to.node);
  if (!from || !to) return null;
  const a = portPoint(from, edge.from.port);
  const b = portPoint(to, edge.to.port);
  if (!a || !b) return null;
  return routePath(a, b, route);
}

/** The box around every node, for `fitTo`. Null for an empty graph. */
export function graphBounds(nodes: GraphNode[]): CanvasRect | null {
  return nodes.length ? rectsBounds(nodes) : null;
}

/** What `canConnect` is asked. */
export interface ConnectQuery {
  from: GraphEnd;
  to: GraphEnd;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

function findPort(nodes: GraphNode[], end: GraphEnd) {
  return nodes.find((n) => n.id === end.node)?.ports.find((p) => p.id === end.port);
}

/**
 * The default rule: out to in, matching types (or either unset), not within
 * one node, no edge twice, and an in port without `multiple` must be free.
 */
export function defaultCanConnect({ from, to, nodes, edges }: ConnectQuery): boolean {
  if (from.node === to.node) return false;
  const a = findPort(nodes, from);
  const b = findPort(nodes, to);
  if (!a || !b || a.direction !== "out" || b.direction !== "in") return false;
  if (a.type && b.type && a.type !== b.type) return false;
  const same = (x: GraphEnd, y: GraphEnd) => x.node === y.node && x.port === y.port;
  if (edges.some((e) => same(e.from, from) && same(e.to, to))) return false;
  if (!(b.multiple ?? false) && edges.some((e) => same(e.to, to))) return false;
  if (!(a.multiple ?? true) && edges.some((e) => same(e.from, from))) return false;
  return true;
}

/** The id `CanvasGraph` proposes for a new edge. */
export function edgeId(from: GraphEnd, to: GraphEnd): string {
  return `${from.node}.${from.port}->${to.node}.${to.port}`;
}
