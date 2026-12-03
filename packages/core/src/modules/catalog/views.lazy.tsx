"use client";

/**
 * The heavy views (charts, the map, the mascot), loaded when a surface first
 * places one, so a surface of forms and tables does not ship a chart engine.
 */
import { useEffect, useState } from "react";
import { Mascot } from "../ai/Mascot.js";
import { BarChart } from "../data/BarChart.js";
import { BreakdownList } from "../data/BreakdownList.js";
import { LineChart } from "../data/LineChart.js";
import { PieChart } from "../data/PieChart.js";
import { Map as MapView } from "../map/Map.js";
import { MapMarkers } from "../map/MapMarkers.js";
import { MapPin } from "../map/MapPin.js";
import type { CatalogViewProps } from "./views.js";

// biome-ignore lint/suspicious/noExplicitAny: values are checked against the catalog's schema before they get here
type Loose = any;

export const LineChartView = ({ props }: CatalogViewProps) => <LineChart {...(props as Loose)} />;
export const BarChartView = ({ props }: CatalogViewProps) => <BarChart {...(props as Loose)} />;
export const PieChartView = ({ props }: CatalogViewProps) => <PieChart {...(props as Loose)} />;
export const BreakdownListView = ({ props }: CatalogViewProps) => (
  <BreakdownList {...(props as Loose)} />
);
export const MascotView = ({ props }: CatalogViewProps) => <Mascot {...(props as Loose)} />;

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
