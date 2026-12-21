"use client";

import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import cx from "../../utils/cx.js";
import styles from "./Canvas.module.css";
import { useCanvasApi } from "./CanvasContext.js";
import type { CanvasPoint } from "./geometry.js";
import {
  type ConnectQuery,
  defaultCanConnect,
  type EdgeRoute,
  edgeId,
  edgePath,
  type GraphEdge,
  type GraphEnd,
  type GraphNode,
  type GraphPort,
  portOffset,
  portPoint,
  portSide,
  routePath,
} from "./graph.js";
import { useCanvasDrag } from "./useCanvasDrag.js";

export interface CanvasGraphLabels {
  /** Read out when a connection starts from a port. */
  connecting: (port: string) => string;
  /** Read out for the in port a keyboard connection points at. */
  target: (port: string) => string;
  /** Read out when nothing can take the connection. */
  noTarget: string;
  connected: (from: string, to: string) => string;
  cancelled: string;
  /** The edge layer's name. */
  edges: string;
  /** An edge's accessible name. */
  edge: (from: string, to: string) => string;
}

const DEFAULT_LABELS: CanvasGraphLabels = {
  connecting: (port) =>
    `Connecting from ${port}. Arrow keys choose a port, Enter connects, Escape cancels.`,
  target: (port) => `To ${port}`,
  noTarget: "No port can take this connection",
  connected: (from, to) => `Connected ${from} to ${to}`,
  cancelled: "Connection cancelled",
  edges: "Edges",
  edge: (from, to) => `Edge from ${from} to ${to}`,
};

export interface CanvasGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** A person connected two ports. Add the edge to your state (the id is a proposal). */
  onConnect: (edge: GraphEdge) => void;
  /** A selected edge was deleted with Delete or Backspace. */
  onDisconnect?: (edgeId: string) => void;
  /** Which connections are allowed. Default `defaultCanConnect`. */
  canConnect?: (query: ConnectQuery) => boolean;
  /** A drag from a port ended on empty canvas: a place to offer "add a node". */
  onConnectEnd?: (info: { from: GraphEnd; at: CanvasPoint }) => void;
  selectedEdge?: string | null;
  onSelectEdge?: (edgeId: string | null) => void;
  /** How edges run between ports. Default `curve`. */
  route?: EdgeRoute;
  /** Drawn at each edge's middle, in world units. */
  edgeLabel?: (edge: GraphEdge) => ReactNode;
  labels?: Partial<CanvasGraphLabels>;
  /** The node `CanvasItem`s. Edges draw under them, the preview over them. */
  children?: ReactNode;
}

interface Connecting {
  /** The port the gesture started from. */
  origin: GraphEnd;
  /** Where the loose end is, in world units. */
  point: CanvasPoint;
  target: GraphEnd | null;
  /** Started from the keyboard: the target moves with the arrow keys. */
  keyboard: boolean;
}

interface GraphContextValue {
  nodes: GraphNode[];
  connecting: Connecting | null;
  portState: (end: GraphEnd) => "origin" | "target" | "open" | "closed" | undefined;
  startDrag: (e: ReactPointerEvent, end: GraphEnd) => void;
  onPortKey: (e: KeyboardEvent, end: GraphEnd) => void;
  portName: (end: GraphEnd) => string;
}

const GraphContext = createContext<GraphContextValue | null>(null);

/** The graph's connecting state, from inside a `CanvasGraph`. */
export function useCanvasGraph() {
  const value = useContext(GraphContext);
  if (!value) throw new Error("useCanvasGraph must be used inside <CanvasGraph>.");
  return { nodes: value.nodes, connecting: value.connecting };
}

const same = (a: GraphEnd | null | undefined, b: GraphEnd | null | undefined) =>
  !!a && !!b && a.node === b.node && a.port === b.port;

/** Screen px within which a loose end snaps to a port. */
const SNAP_PX = 24;

/**
 * Nodes and the edges between them. Put the nodes' `CanvasItem`s inside, each
 * with a `CanvasPorts`: people drag from a port (or press Enter on it) to
 * connect, and select an edge to delete it. The app owns `nodes` and `edges`
 * and adds what `onConnect` proposes.
 */
export function CanvasGraph({
  nodes,
  edges,
  onConnect,
  onDisconnect,
  canConnect = defaultCanConnect,
  onConnectEnd,
  selectedEdge = null,
  onSelectEdge,
  route = "curve",
  edgeLabel,
  labels: labelsProp,
  children,
}: CanvasGraphProps) {
  const api = useCanvasApi();
  const drag = useCanvasDrag();
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelsProp }), [labelsProp]);
  const [connecting, setConnecting] = useState<Connecting | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const live = useRef({ nodes, edges, canConnect });
  live.current = { nodes, edges, canConnect };

  const portName = useCallback(
    (end: GraphEnd) => {
      const node = nodes.find((n) => n.id === end.node);
      const port = node?.ports.find((p) => p.id === end.port);
      return `${node?.label ?? end.node} ${port?.label ?? end.port}`;
    },
    [nodes],
  );

  /** Puts the two ends in out-to-in order, whichever one the gesture began at. */
  const ordered = useCallback((origin: GraphEnd, other: GraphEnd) => {
    const port = live.current.nodes
      .find((n) => n.id === origin.node)
      ?.ports.find((p) => p.id === origin.port);
    return port?.direction === "in" ? { from: other, to: origin } : { from: origin, to: other };
  }, []);

  /** Every port the gesture could end at, nearest first. */
  const candidates = useCallback(
    (origin: GraphEnd, near: CanvasPoint) => {
      const { nodes: all, edges: current, canConnect: allowed } = live.current;
      const found: { end: GraphEnd; distance: number }[] = [];
      for (const node of all) {
        for (const port of node.ports) {
          const end = { node: node.id, port: port.id };
          if (same(end, origin)) continue;
          if (!allowed({ ...ordered(origin, end), nodes: all, edges: current })) continue;
          const p = portPoint(node, port.id);
          if (p) found.push({ end, distance: Math.hypot(p.x - near.x, p.y - near.y) });
        }
      }
      return found.sort((a, b) => a.distance - b.distance);
    },
    [ordered],
  );

  const finish = useCallback(
    (origin: GraphEnd, target: GraphEnd | null) => {
      setConnecting(null);
      if (!target) return false;
      const { from, to } = ordered(origin, target);
      onConnect({ id: edgeId(from, to), from, to });
      setAnnouncement(labels.connected(portName(from), portName(to)));
      return true;
    },
    [ordered, onConnect, labels, portName],
  );

  const startDrag = useCallback(
    (e: ReactPointerEvent, origin: GraphEnd) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      onSelectEdge?.(null);
      const snap = (point: CanvasPoint) => {
        const radius = SNAP_PX / api.getView().zoom;
        const nearest = candidates(origin, point)[0];
        return nearest && nearest.distance <= radius ? nearest.end : null;
      };
      drag(e, {
        onStart: ({ point }) => {
          setConnecting({ origin, point, target: snap(point), keyboard: false });
          setAnnouncement(labels.connecting(portName(origin)));
        },
        onMove: ({ point }) => {
          setConnecting({ origin, point, target: snap(point), keyboard: false });
        },
        onEnd: ({ point, moved }) => {
          if (!moved) return;
          const target = snap(point);
          if (!finish(origin, target)) onConnectEnd?.({ from: origin, at: point });
        },
      });
    },
    [api, drag, candidates, finish, labels, portName, onConnectEnd, onSelectEdge],
  );

  const onPortKey = useCallback(
    (e: KeyboardEvent, end: GraphEnd) => {
      const active = connecting?.keyboard && same(connecting.origin, end) ? connecting : null;
      if (!active) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        e.stopPropagation();
        const node = nodes.find((n) => n.id === end.node);
        const start = node && portPoint(node, end.port);
        if (!start) return;
        const first = candidates(end, start)[0]?.end ?? null;
        setConnecting({ origin: end, point: start, target: first, keyboard: true });
        setAnnouncement(
          `${labels.connecting(portName(end))} ${first ? labels.target(portName(first)) : labels.noTarget}`,
        );
        return;
      }
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        setConnecting(null);
        setAnnouncement(labels.cancelled);
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finish(active.origin, active.target);
        return;
      }
      const step =
        e.key === "ArrowDown" || e.key === "ArrowRight"
          ? 1
          : e.key === "ArrowUp" || e.key === "ArrowLeft"
            ? -1
            : 0;
      if (!step) return;
      e.preventDefault();
      const list = candidates(active.origin, active.point).map((c) => c.end);
      if (!list.length) return;
      const at = list.findIndex((c) => same(c, active.target));
      const next = list[(at + step + list.length) % list.length];
      setConnecting({ ...active, target: next });
      setAnnouncement(labels.target(portName(next)));
    },
    [connecting, nodes, candidates, finish, labels, portName],
  );

  const open = useMemo(() => {
    if (!connecting) return null;
    return candidates(connecting.origin, connecting.point).map((c) => c.end);
  }, [connecting, candidates]);

  const portState = useCallback(
    (end: GraphEnd) => {
      if (!connecting || !open) return undefined;
      if (same(end, connecting.origin)) return "origin";
      if (same(end, connecting.target)) return "target";
      return open.some((c) => same(c, end)) ? "open" : "closed";
    },
    [connecting, open],
  );

  const context = useMemo<GraphContextValue>(
    () => ({ nodes, connecting, portState, startDrag, onPortKey, portName }),
    [nodes, connecting, portState, startDrag, onPortKey, portName],
  );

  let preview: string | null = null;
  if (connecting) {
    const node = nodes.find((n) => n.id === connecting.origin.node);
    const a = node && portPoint(node, connecting.origin.port);
    const targetNode = connecting.target && nodes.find((n) => n.id === connecting.target?.node);
    const b = (targetNode &&
      connecting.target &&
      portPoint(targetNode, connecting.target.port)) ?? {
      ...connecting.point,
      normal: a ? { x: -a.normal.x, y: -a.normal.y } : { x: 0, y: 0 },
    };
    const originPort = node?.ports.find((p) => p.id === connecting.origin.port);
    if (a)
      preview = originPort?.direction === "in" ? routePath(b, a, route) : routePath(a, b, route);
  }

  return (
    <GraphContext.Provider value={context}>
      <svg className={styles.edges}>
        <title>{labels.edges}</title>
        {edges.map((edge) => {
          const d = edgePath(edge, nodes, route);
          if (!d) return null;
          const selected = edge.id === selectedEdge;
          return (
            // biome-ignore lint/a11y/useSemanticElements: an SVG path has no button element; the group is the focusable edge
            <g
              key={edge.id}
              role="button"
              tabIndex={0}
              aria-label={labels.edge(portName(edge.from), portName(edge.to))}
              aria-pressed={selected}
              data-canvas-ui=""
              data-edge-state={edge.state && edge.state !== "idle" ? edge.state : undefined}
              data-selected={selected || undefined}
              className={styles.edge}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                onSelectEdge?.(selected ? null : edge.id);
              }}
              onFocus={() => onSelectEdge?.(edge.id)}
              onKeyDown={(e) => {
                if ((e.key === "Delete" || e.key === "Backspace") && onDisconnect) {
                  e.preventDefault();
                  onDisconnect(edge.id);
                }
                if (e.key === "Escape") onSelectEdge?.(null);
              }}
            >
              <path d={d} className={styles.edgeHit} />
              <path d={d} className={styles.edgeLine} />
            </g>
          );
        })}
      </svg>
      {edgeLabel &&
        edges.map((edge) => {
          const label = edgeLabel(edge);
          const from = nodes.find((n) => n.id === edge.from.node);
          const to = nodes.find((n) => n.id === edge.to.node);
          const a = from && portPoint(from, edge.from.port);
          const b = to && portPoint(to, edge.to.port);
          if (label == null || !a || !b) return null;
          return (
            <div
              key={edge.id}
              className={styles.edgeLabel}
              style={{
                transform: `translate(${(a.x + b.x) / 2}px, ${(a.y + b.y) / 2}px) translate(-50%, -50%)`,
              }}
            >
              {label}
            </div>
          );
        })}
      {children}
      {preview && (
        <svg className={cx(styles.edges, styles.previewLayer)} aria-hidden="true">
          <path
            d={preview}
            className={styles.edgePreview}
            data-snapped={!!connecting?.target || undefined}
          />
        </svg>
      )}
      <span className={styles.graphLive} aria-live="polite">
        {announcement}
      </span>
    </GraphContext.Provider>
  );
}

export interface CanvasPortsProps {
  node: GraphNode;
  /** Shows each port's label beside its dot. Default true. */
  showLabels?: boolean;
}

/** A node's ports, drawn on its sides. Put it inside the node's `CanvasItem`. */
export function CanvasPorts({ node, showLabels = true }: CanvasPortsProps) {
  const graph = useContext(GraphContext);
  if (!graph) throw new Error("CanvasPorts must be inside <CanvasGraph>.");
  return (
    <>
      {node.ports.map((port: GraphPort) => {
        const end = { node: node.id, port: port.id };
        const side = portSide(port);
        const t = portOffset(node, port) * 100;
        const place =
          side === "left"
            ? { left: "0%", top: `${t}%` }
            : side === "right"
              ? { left: "100%", top: `${t}%` }
              : side === "top"
                ? { left: `${t}%`, top: "0%" }
                : { left: `${t}%`, top: "100%" };
        return (
          <button
            key={port.id}
            type="button"
            className={styles.port}
            style={place}
            data-side={side}
            data-direction={port.direction}
            data-port-state={graph.portState(end)}
            aria-label={graph.portName(end)}
            onPointerDown={(e) => graph.startDrag(e, end)}
            onKeyDown={(e) => graph.onPortKey(e, end)}
          >
            {showLabels && port.label && <span className={styles.portLabel}>{port.label}</span>}
          </button>
        );
      })}
    </>
  );
}
