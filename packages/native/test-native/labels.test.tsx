import { describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import {
  BarChart,
  ChatComposer,
  ConfirmButton,
  Dialog,
  LabelsProvider,
  LineChart,
  NotificationBell,
  Pagination,
  Spinner,
  Table,
  Text,
} from "../src";
import { hu } from "../src/locales/hu";
import { ThemeProvider } from "../src/theme";

const themed = (node: ReactNode) => <ThemeProvider theme="dark">{node}</ThemeProvider>;
const inHungarian = (node: ReactNode) =>
  themed(<LabelsProvider labels={hu}>{node}</LabelsProvider>);

describe("LabelsProvider", () => {
  it("keeps English without one", async () => {
    await render(themed(<Pagination total={3} />));
    expect(screen.getByLabelText("Next page")).toBeTruthy();
    expect(screen.getByLabelText("Page 2")).toBeTruthy();
  });

  it("gives components their words, with and without a labels prop", async () => {
    await render(
      inHungarian(
        <>
          <Pagination total={3} />
          <ChatComposer onSend={() => {}} />
          <Spinner />
          <ConfirmButton label="Törlés" mode="hold" onConfirm={() => {}} />
          <NotificationBell unreadCount={3}>
            <Text>Semmi</Text>
          </NotificationBell>
          <Table data={{ headers: [{ content: "Név", key: "name" }], rows: [] }} searchable />
        </>,
      ),
    );
    expect(screen.getByLabelText("Következő oldal")).toBeTruthy();
    expect(screen.getByLabelText("2. oldal")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Törlés" }).props.accessibilityHint).toBe(
      "Tartsd lenyomva: Törlés",
    );
    expect(screen.getByLabelText("Küldés")).toBeTruthy();
    expect(screen.getByLabelText("Betöltés")).toBeTruthy();
    expect(screen.getByLabelText(/Értesítések.*3 olvasatlan/)).toBeTruthy();
    expect(screen.getByLabelText("Keresés")).toBeTruthy();
    expect(screen.getByText("Nincs találat")).toBeTruthy();
  });

  it("reaches into a Dialog", async () => {
    await render(
      inHungarian(
        <Dialog open onClose={() => {}} title="Asztal">
          <Text>Négy fő</Text>
        </Dialog>,
      ),
    );
    expect(screen.getAllByLabelText("Bezárás").length).toBeGreaterThan(0);
    expect(screen.queryByLabelText("Close")).toBeNull();
  });

  it("lets a component's own words win, and nests", async () => {
    await render(
      inHungarian(
        <LabelsProvider labels={{ pagination: { last: "Vége" }, spinner: { loading: undefined } }}>
          <Pagination total={5} labels={{ next: "Tovább", previous: undefined }} />
          <Spinner aria-label="Asztalok betöltése" />
        </LabelsProvider>,
      ),
    );
    expect(screen.getByLabelText("Tovább")).toBeTruthy();
    expect(screen.getByLabelText("Előző oldal")).toBeTruthy();
    expect(screen.getByLabelText("Asztalok betöltése")).toBeTruthy();
  });
});

describe("a chart series' label and format", () => {
  const data = [
    { day: "Mon", eur: 1200, orders: 8 },
    { day: "Tue", eur: 900, orders: 6 },
  ];
  const series = [
    {
      key: "eur",
      label: "Revenue",
      format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const,
    },
    { key: "orders", label: "Orders" },
  ];

  it.each([
    ["BarChart", BarChart],
    ["LineChart", LineChart],
  ])("names %s's series and writes each its own way", async (_, Chart) => {
    await render(themed(<Chart data={data} series={series} />));
    await fireEvent(screen.getByTestId("chart-plot"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 240 } },
    });
    expect(screen.getAllByText("Revenue").length).toBeGreaterThan(0);
    expect(screen.queryByText("eur")).toBeNull();
    const row = screen.getByLabelText(/Mon.*Revenue €1,200.*Orders 8/);
    await fireEvent.press(row);
    expect(screen.getByText("€1,200")).toBeTruthy();
  });
});
