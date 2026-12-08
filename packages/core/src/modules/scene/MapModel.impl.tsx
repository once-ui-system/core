"use client";

import type { CustomLayerInterface, CustomRenderMethodInput, Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type * as Three from "three";
import * as THREE from "three";
import { useMap } from "../map/MapContext.js";
import type { LngLat } from "../map/types.js";
import { resolveSceneColor } from "./color.js";
import type { SceneColor } from "./types.js";

export interface MapModelProps {
  /** Where the model stands, `[longitude, latitude]`. */
  position: LngLat;
  /** A `.glb` or `.gltf` URL. Loaded once per map, however many times it is placed. */
  src?: string;
  /**
   * A three.js object to place instead of a file, such as a model built in
   * code. Give the same object for the life of the component.
   */
  object?: Three.Object3D;
  /**
   * Which way the model faces, in degrees clockwise from north. The model's
   * front is its +Z side, as glTF has it. Default 0.
   */
  heading?: number;
  /** The model's length on the ground (its longest side), in metres. Default 10. */
  size?: number;
  /**
   * The smallest the model draws, in pixels, so it stays visible when the map
   * is zoomed out. Default 28. Set 0 to keep it to scale at every zoom.
   */
  minPixelSize?: number;
  /** Metres above the ground. Default 0. */
  altitude?: number;
  /**
   * Repaints every material in this colour, so a plain model wears the
   * theme. Leave it unset to keep the model's own colours.
   */
  color?: SceneColor;
  /** Fires once the model is on the map, with its root object. */
  onLoad?: (model: Three.Object3D) => void;
  /** Fires when the file cannot be loaded or parsed. */
  onError?: (error: unknown) => void;
}

/** One placed model, read by the shared layer on every frame. */
interface Entry {
  holder: THREE.Group;
  position: LngLat;
  heading: number;
  size: number;
  minPixelSize: number;
  altitude: number;
  /** The model's longest horizontal side in its own units, once loaded. */
  length: number;
}

interface ModelLayer {
  entries: Set<Entry>;
  scene: THREE.Scene;
  sun: THREE.DirectionalLight;
  sky: THREE.HemisphereLight;
  load: (src: string) => Promise<THREE.Object3D>;
}

const LAYER_ID = "once-ui-map-models";
/** One shared layer per map: one renderer on the map's own WebGL context. */
const layers = new WeakMap<MapLibreMap, ModelLayer>();

/** Metres one pixel spans at this latitude and zoom (MapLibre tiles are 512px). */
function metresPerPixel(lat: number, zoom: number): number {
  return (40075016.686 * Math.cos((lat * Math.PI) / 180)) / (512 * 2 ** zoom);
}

function layerFor(map: MapLibreMap): ModelLayer {
  const existing = layers.get(map);
  if (existing) return existing;

  const scene = new THREE.Scene();
  const sky = new THREE.HemisphereLight(0xffffff, 0x445566, 2.2);
  // Light from above and a little to the side: the model turns under it,
  // and a light straight overhead reads the same at every heading.
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(0.4, 1, 0.25);
  scene.add(sky, sun);

  const models = new Map<string, Promise<THREE.Object3D>>();
  const load = (src: string) => {
    let pending = models.get(src);
    if (!pending) {
      pending = import("three/addons/loaders/GLTFLoader.js").then(
        ({ GLTFLoader }) =>
          new Promise<THREE.Object3D>((resolve, reject) => {
            new GLTFLoader().load(src, (gltf) => resolve(gltf.scene), undefined, reject);
          }),
      );
      models.set(src, pending);
      pending.catch(() => models.delete(src));
    }
    return pending.then((model) => model.clone(true));
  };

  const layer: ModelLayer = { entries: new Set(), scene, sun, sky, load };
  layers.set(map, layer);
  return layer;
}

/**
 * The custom layer that draws every model. Each model renders in its own
 * pass with its own matrix, so a fleet spread over a country keeps full
 * precision instead of sharing one far-away origin.
 */
function customLayer(map: MapLibreMap, lib: typeof import("maplibre-gl")): CustomLayerInterface {
  const layer = layerFor(map);
  const camera = new THREE.Camera();
  let renderer: THREE.WebGLRenderer | null = null;
  const projection = new THREE.Matrix4();
  const model = new THREE.Matrix4();
  const rotateX = new THREE.Matrix4().makeRotationX(Math.PI / 2);
  const rotateZ = new THREE.Matrix4();
  const scale = new THREE.Matrix4();
  const translate = new THREE.Matrix4();

  return {
    id: LAYER_ID,
    type: "custom",
    renderingMode: "3d",
    onAdd(_map, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    },
    onRemove() {
      renderer = null;
    },
    render(_gl, options: CustomRenderMethodInput) {
      if (!renderer || layer.entries.size === 0) return;
      projection.fromArray(options.defaultProjectionData.mainMatrix as ArrayLike<number>);
      const zoom = map.getZoom();
      const children = layer.scene.children;
      for (const entry of layer.entries) {
        if (entry.length === 0) continue;
        const [lng, lat] = entry.position;
        const ground = Math.max(entry.size, entry.minPixelSize * metresPerPixel(lat, zoom));
        const at = lib.MercatorCoordinate.fromLngLat({ lng, lat }, entry.altitude);
        const unit = at.meterInMercatorCoordinateUnits() * (ground / entry.length);
        translate.makeTranslation(at.x, at.y, at.z);
        // Mercator y points south: flip it so the model stays right-handed,
        // then turn its +Z front from south to the heading, clockwise.
        scale.makeScale(unit, -unit, unit);
        rotateZ.makeRotationZ(Math.PI - (entry.heading * Math.PI) / 180);
        model.copy(translate).multiply(scale).multiply(rotateZ).multiply(rotateX);
        camera.projectionMatrix.copy(projection).multiply(model);
        for (const child of children) {
          if (child instanceof THREE.Group) child.visible = child === entry.holder;
        }
        renderer.resetState();
        renderer.render(layer.scene, camera);
      }
    },
  };
}

/** The longest horizontal side of an object, in its own units. */
function groundLength(object: THREE.Object3D): number {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  return Math.max(size.x, size.z, 1e-6);
}

/**
 * Re-tints a model's materials with a theme colour. Materials can be shared
 * with the cached original, so each mesh gets its own copy first.
 */
function tint(object: THREE.Object3D, color: THREE.Color) {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!mesh.userData.onceUiTinted) {
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((m) => m.clone())
        : mesh.material.clone();
      mesh.userData.onceUiTinted = true;
    }
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      (material as THREE.MeshStandardMaterial).color?.copy(color);
    }
  });
}

const MapModelImpl = ({
  position,
  src,
  object,
  heading = 0,
  size = 10,
  minPixelSize = 28,
  altitude = 0,
  color,
  onLoad,
  onError,
}: MapModelProps) => {
  const { map, lib, styleVersion, theme } = useMap();
  const [entry] = useState<Entry>(() => ({
    holder: new THREE.Group(),
    position,
    heading,
    size,
    minPixelSize,
    altitude,
    length: 0,
  }));
  const [content, setContent] = useState<THREE.Object3D | null>(null);
  const latest = useRef({ onLoad, onError });
  latest.current = { onLoad, onError };

  // The shared layer: added once per style, since a style swap drops it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: styleVersion re-adds the layer after a style swap
  useEffect(() => {
    layerFor(map);
    if (!map.getLayer(LAYER_ID)) {
      try {
        map.addLayer(customLayer(map, lib));
      } catch {
        // The style is mid-swap; the next styleVersion adds it.
      }
    }
  }, [map, lib, styleVersion]);

  // Register this model with the layer while mounted.
  useEffect(() => {
    const layer = layerFor(map);
    layer.scene.add(entry.holder);
    layer.entries.add(entry);
    map.triggerRepaint();
    return () => {
      layer.entries.delete(entry);
      layer.scene.remove(entry.holder);
      map.triggerRepaint();
    };
  }, [map, entry]);

  // The content: a file, or an object built in code.
  useEffect(() => {
    let cancelled = false;
    let placed: THREE.Object3D | null = null;
    const place = (next: THREE.Object3D) => {
      placed = next;
      entry.holder.add(next);
      entry.length = groundLength(next);
      setContent(next);
      map.triggerRepaint();
      latest.current.onLoad?.(next);
    };
    if (object) place(object);
    else if (src) {
      layerFor(map)
        .load(src)
        .then(
          (loaded) => {
            if (!cancelled) place(loaded);
          },
          (error) => {
            if (cancelled) return;
            console.warn(`[@once-ui-system/core] <MapModel /> could not load ${src}:`, error);
            latest.current.onError?.(error);
          },
        );
    }
    return () => {
      cancelled = true;
      if (placed) entry.holder.remove(placed);
      entry.length = 0;
      setContent(null);
      map.triggerRepaint();
    };
  }, [map, entry, src, object]);

  // Colour: a token, resolved in the map's theme.
  // biome-ignore lint/correctness/useExhaustiveDependencies: theme re-reads the token
  useEffect(() => {
    if (!content || !color) return;
    const { r, g, b } = resolveSceneColor(color, map.getContainer());
    tint(content, new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace));
    map.triggerRepaint();
  }, [map, content, color, theme]);

  // Placement: read on the next frame, no re-registration.
  useEffect(() => {
    entry.position = position;
    entry.heading = heading;
    entry.size = size;
    entry.minPixelSize = minPixelSize;
    entry.altitude = altitude;
    map.triggerRepaint();
  }, [map, entry, position, heading, size, minPixelSize, altitude]);

  return null;
};

MapModelImpl.displayName = "MapModel";

export default MapModelImpl;
