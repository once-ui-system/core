"use client";

/**
 * The map views, an entry of their own: `Map` imports maplibre-gl, an optional
 * peer, and a bundler resolves every import it can see, lazy ones included. An
 * app that wants maps in agent surfaces installs maplibre-gl and registers the
 * views once, in a client module; every other app builds without it.
 *
 *   import { registerCatalogMap } from "@once-ui-system/core/catalog/map";
 *   registerCatalogMap();
 */
import { useEffect, useState } from "react";
import { Map as MapView } from "../map/Map.js";
import { MapMarkers } from "../map/MapMarkers.js";
import { MapPin } from "../map/MapPin.js";
import { type CatalogView, type CatalogViewProps, registerCatalogViews } from "./views.js";

// biome-ignore lint/suspicious/noExplicitAny: values are checked against the catalog's schema before they get here
type Loose = any;

export const MapViewView = ({ props, children }: CatalogViewProps) => {
  const { "aria-label": label, ...rest } = props as Loose;
  return (
    <MapView {...rest} labels={label ? { map: label } : undefined}>
      {children}
    </MapView>
  );
};

export function MapMarkersView({ props, emit, setValue }: CatalogViewProps) {
  const { items, activeId, cluster } = props as Loose;
  const [active, setActive] = useState<string | undefined>(activeId);
  useEffect(() => setActive(activeId), [activeId]);
  return (
    <MapMarkers
      items={items}
      activeId={active}
      cluster={cluster}
      renderItem={(item: Loose) => (
        <MapPin
          icon={item.icon}
          tone={item.tone}
          variant={item.label ? "pill" : "dot"}
          active={item.id === active}
          onClick={() => {
            setActive(item.id);
            setValue?.(item.id);
            emit("select");
          }}
        >
          {item.label}
        </MapPin>
      )}
    />
  );
}

/** The catalog's map views. */
export const catalogMapViews: Record<"Map" | "MapMarkers", CatalogView> = {
  Map: (view) => <MapViewView {...view} />,
  MapMarkers: (view) => <MapMarkersView {...view} />,
};

/** Lets the catalog's renderers draw `Map` and `MapMarkers`. Call it once, on the client. */
export function registerCatalogMap() {
  registerCatalogViews(catalogMapViews);
}
