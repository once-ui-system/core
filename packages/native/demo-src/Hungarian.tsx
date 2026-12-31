import { useState } from "react";
import {
  BarChart,
  ChatComposer,
  Column,
  ConfirmButton,
  LabelsProvider,
  LineChart,
  NotificationBell,
  Pagination,
  Row,
  Select,
  Spinner,
  Table,
  Text,
} from "../src";
import { hu } from "../src/locales/hu";

const WEEK = [
  { day: "H", bevetel: 182000, rendeles: 41 },
  { day: "K", bevetel: 164000, rendeles: 37 },
  { day: "Sze", bevetel: 221000, rendeles: 52 },
  { day: "Cs", bevetel: 243000, rendeles: 58 },
  { day: "P", bevetel: 318000, rendeles: 71 },
];
const HUF = { style: "currency", currency: "HUF", maximumFractionDigits: 0 } as const;

/** A screen in Hungarian: only the app's own words are written here. */
export function Hungarian() {
  const [table, setTable] = useState("");
  return (
    <LabelsProvider labels={hu}>
      <Column fill background="page" padding="16" gap="16">
        <Row horizontal="between" vertical="center">
          <Spinner />
          <NotificationBell unreadCount={3}>
            <Text>Semmi új</Text>
          </NotificationBell>
        </Row>
        <BarChart
          title="E heti forgalom"
          data={WEEK}
          series={[{ key: "bevetel", label: "Bevétel", format: HUF, color: "emerald" }]}
          locale="hu-HU"
        />
        <LineChart title="Jövő hét" data={[]} series={{ key: "bevetel" }} />
        <Table data={{ headers: [{ content: "Vendég", key: "guest" }], rows: [] }} searchable />
        <Select
          label="Asztal"
          options={[{ label: "Terasz", value: "t" }]}
          value={table}
          onValueChange={(value) => setTable(String(value))}
          searchable
        />
        <Pagination total={5} />
        <ConfirmButton label="Foglalás törlése" armed onConfirm={() => {}} />
        <ChatComposer onSend={() => {}} />
      </Column>
    </LabelsProvider>
  );
}
