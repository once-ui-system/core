import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Table, type TableColumn } from "../components/Table";
import { LayoutProvider } from "../contexts/LayoutProvider";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

type Room = { id: string; name: string; floor: string; capacity: number; status: string };

const rooms: Room[] = [
  { id: "r1", name: "Atrium", floor: "Ground", capacity: 40, status: "Open" },
  { id: "r2", name: "Loft", floor: "Third", capacity: 12, status: "Booked" },
];

const columns: TableColumn<Room>[] = [
  { key: "name", header: "Name", sortable: true },
  { key: "status", header: "Status" },
  { key: "floor", header: "Floor" },
  { key: "capacity", header: "Capacity", sortable: true, align: "right" },
];

/** The phone role class of each cell in the first data row. */
const roles = () =>
  within(within(screen.getAllByRole("rowgroup")[1]).getAllByRole("row")[0])
    .getAllByRole("cell")
    .map((cell) => cell.className.match(/phone(Title|Subtitle|Meta|Trailing|Hide)/)?.[1] ?? null);

const phoneScreen = (matches: boolean) =>
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as unknown as MediaQueryList,
  );

afterEach(() => vi.restoreAllMocks());

describe("Table phone layout", () => {
  it("gives every column a role by default: title, a status-like trailing, the rest meta", () => {
    render(<Table columns={columns} rows={rooms} />, { wrapper: wrap });
    expect(roles()).toEqual(["Title", "Trailing", "Meta", "Meta"]);
  });

  it("makes the last of three or more columns trailing when none reads as a status", () => {
    render(<Table columns={columns.filter((column) => column.key !== "status")} rows={rooms} />, {
      wrapper: wrap,
    });
    expect(roles()).toEqual(["Title", "Meta", "Trailing"]);
  });

  it("keeps a column's own role, and drops nothing it does not hide", () => {
    render(
      <Table
        columns={[
          { ...columns[0], phone: "subtitle" },
          { ...columns[1] },
          { ...columns[2], phone: "title" },
          { ...columns[3], phone: "hide" },
        ]}
        rows={rooms}
      />,
      { wrapper: wrap },
    );
    expect(roles()).toEqual(["Subtitle", "Trailing", "Title", "Hide"]);
  });

  it('adds no phone classes with phoneLayout="scroll"', () => {
    render(<Table columns={columns} rows={rooms} phoneLayout="scroll" />, { wrapper: wrap });
    expect(roles()).toEqual([null, null, null, null]);
  });

  it("sorts from a select on a phone, where the header row is hidden", async () => {
    phoneScreen(true);
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(<Table columns={columns} rows={rooms} onSortChange={onSortChange} />, {
      wrapper: wrap,
    });
    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    await user.click(await screen.findByRole("option", { name: "Capacity, ascending" }));
    expect(onSortChange).toHaveBeenLastCalledWith({ key: "capacity", direction: "asc" });
    const names = within(screen.getAllByRole("rowgroup")[1])
      .getAllByRole("row")
      .map((row) => within(row).getAllByRole("cell")[0].textContent);
    expect(names).toEqual(["Loft", "Atrium"]);
  });

  it("renders no sort select on a wider screen", () => {
    phoneScreen(false);
    render(<Table columns={columns} rows={rooms} />, { wrapper: wrap });
    expect(screen.queryByRole("combobox", { name: "Sort by" })).toBeNull();
  });
});
