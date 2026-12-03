"use client";

/**
 * The heavy views (charts and the mascot), loaded when a surface first
 * places one, so a surface of forms and tables does not ship a chart engine.
 */
import { Mascot } from "../ai/Mascot.js";
import { BarChart } from "../data/BarChart.js";
import { BreakdownList } from "../data/BreakdownList.js";
import { LineChart } from "../data/LineChart.js";
import { PieChart } from "../data/PieChart.js";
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
