"use client";

import React, { Suspense } from "react";
import type { MapModelProps } from "./MapModel.impl.js";

const MapModelImpl = React.lazy<React.ComponentType<MapModelProps>>(() =>
  import("./MapModel.impl.js").catch(() => {
    console.warn(
      '[@once-ui-system/core] <MapModel /> requires the "three" package. Install it with: npm install three',
    );
    return { default: () => null };
  }),
);

/**
 * A 3D model standing on a `<Map>`: a delivery truck, a drone, a building.
 * It draws into the map's own WebGL canvas through a MapLibre custom layer,
 * so it sits at a real position, is sized in metres, turns to a heading and
 * tilts with the camera among the 3D buildings. Every model on a map shares
 * one layer and one renderer.
 *
 * It lives in `/scene` because it needs `three`, the optional peer Scene
 * loads; `/map` stays free of it. Place it inside a `<Map>`. For a label or a
 * click target, put a `MapMarker` at the same position.
 *
 * @example
 * <Map defaultViewport={{ center: [19.04, 47.5], zoom: 16, pitch: 60 }} buildings="3d">
 *   <MapModel src="/models/truck.glb" position={[19.04, 47.5]} heading={90} size={12} />
 * </Map>
 */
const MapModel = (props: MapModelProps) => (
  <Suspense fallback={null}>
    <MapModelImpl {...props} />
  </Suspense>
);

MapModel.displayName = "MapModel";

export type { MapModelProps } from "./MapModel.impl.js";
export { MapModel };
