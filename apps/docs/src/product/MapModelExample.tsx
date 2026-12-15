"use client";

// biome-ignore lint/suspicious/noShadowRestrictedNames: the docs show the component under its own name
import { type LngLat, Map, MapRoute } from "@once-ui-system/core/map";
import { MapModel } from "@once-ui-system/core/scene";
import { useEffect, useState } from "react";
// Types only: three is loaded when the example mounts (see below), so the
// MDX map that every doc page carries does not ship it.
import type * as THREE from "three";

/** A short run along the Pest embankment, past the Parliament. */
const ROUTE: LngLat[] = [
  [19.0402, 47.4979],
  [19.0457, 47.5005],
  [19.0512, 47.5021],
  [19.0545, 47.5065],
  [19.0611, 47.5089],
];

const RAD = Math.PI / 180;

const metres = ([lng1, lat1]: LngLat, [lng2, lat2]: LngLat) =>
  Math.hypot((lng2 - lng1) * Math.cos(((lat1 + lat2) / 2) * RAD), lat2 - lat1) * 111320;

const bearing = ([lng1, lat1]: LngLat, [lng2, lat2]: LngLat) =>
  (Math.atan2((lng2 - lng1) * Math.cos(((lat1 + lat2) / 2) * RAD), lat2 - lat1) / RAD + 360) % 360;

/** Where the truck is at a fraction of the route, and which way it faces. */
function along(path: LngLat[], progress: number): { position: LngLat; heading: number } {
  const lengths = path.slice(1).map((point, i) => metres(path[i], point));
  let left = progress * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const t = Math.min(left / lengths[i], 1);
      const [a, b] = [path[i], path[i + 1]];
      return {
        position: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        heading: bearing(a, b),
      };
    }
    left -= lengths[i];
  }
  return { position: path[path.length - 1], heading: 0 };
}

/**
 * A low-poly box truck built in code, about 12 m long, front on +Z and up on
 * +Y as glTF has it, so it stands in for the `truck.glb` of the snippet.
 */
function buildTruck(three: typeof THREE): THREE.Group {
  const truck = new three.Group();
  const paint = (color: string, roughness = 0.55, metalness = 0.1) =>
    new three.MeshStandardMaterial({ color, roughness, metalness });
  const cab = paint("#3d7bff", 0.4, 0.2);
  const cargo = paint("#e8ecef", 0.7, 0);
  const dark = paint("#1b1f24", 0.8, 0);
  const glass = paint("#9fd3e6", 0.15, 0.6);
  const box = (
    w: number,
    h: number,
    l: number,
    material: THREE.Material,
    [x, y, z]: [number, number, number],
  ) => {
    const mesh = new three.Mesh(new three.BoxGeometry(w, h, l), material);
    mesh.position.set(x, y, z);
    truck.add(mesh);
    return mesh;
  };
  box(2.3, 0.35, 11.4, dark, [0, 0.75, 0]);
  box(2.55, 3.1, 8.4, cargo, [0, 2.5, -1.4]);
  box(2.45, 2.5, 2.4, cab, [0, 2.15, 4.25]);
  box(2.2, 0.9, 0.05, glass, [0, 2.85, 5.46]);
  box(2.45, 0.5, 1.4, cab, [0, 3.6, 3.75]).rotation.x = -0.25;
  const wheel = new three.CylinderGeometry(0.55, 0.55, 0.4, 16);
  wheel.rotateZ(Math.PI / 2);
  for (const z of [4.1, -3.3, -4.6]) {
    for (const x of [-1.2, 1.2]) {
      const mesh = new three.Mesh(wheel, dark);
      mesh.position.set(x, 0.55, z);
      truck.add(mesh);
    }
  }
  return truck;
}

/** A truck driving a route among the 3D buildings; it holds still for reduced motion. */
export function MapModelExample() {
  const [truck, setTruck] = useState<THREE.Group | null>(null);
  const [progress, setProgress] = useState(0.4);

  // three is heavy (~100 KB gzipped) and MapModel loads it lazily itself, so
  // the example loads it the same way instead of importing it at the top.
  useEffect(() => {
    let live = true;
    import("three").then((three) => {
      if (live) setTruck(buildTruck(three));
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // One run every 40 seconds, then back to the start.
      setProgress((p) => (p + (now - last) / 40_000) % 1);
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const { position, heading } = along(ROUTE, progress);

  return (
    <Map
      height={420}
      buildings="3d"
      defaultViewport={{ center: [19.0505, 47.5017], zoom: 15.4, pitch: 60, bearing: -20 }}
    >
      <MapRoute path={ROUTE} progress={progress} />
      {truck && (
        <MapModel
          object={truck}
          position={position}
          heading={heading}
          size={12}
          minPixelSize={56}
        />
      )}
    </Map>
  );
}
