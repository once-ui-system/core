import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, Fragment, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Table, type TableHandle } from "../components/Table";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { useVirtualList } from "../hooks/useVirtualList";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

function Names({ count, scroller }: { count: number; scroller?: "box" }) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const list = useVirtualList({
    count,
    estimateSize: 40,
    scroller: scroller === "box" ? box : undefined,
  });
  let end = 0;
  return (
    <div ref={setBox} data-testid="box" style={{ overflowY: "auto", height: 400 }}>
      <ul ref={list.listRef} data-total={list.totalSize}>
        {list.items.map((item) => {
          const gap = item.start - end;
          end = item.start + item.size;
          return (
            <Fragment key={item.key}>
              {gap > 0 && <li aria-hidden data-gap={gap} />}
              <li ref={list.measureRef} data-index={item.index}>{`Name ${item.index}`}</li>
            </Fragment>
          );
        })}
      </ul>
    </div>
  );
}

describe("useVirtualList", () => {
  afterEach(() => {
    window.scrollY = 0;
  });

  it("renders a screenful and reports the whole height", () => {
    const { container } = render(<Names count={10_000} />);
    expect(screen.getByText("Name 0")).toBeTruthy();
    expect(screen.queryByText("Name 500")).toBeNull();
    expect(container.querySelectorAll("li[data-index]").length).toBeLessThan(60);
    expect(container.querySelector("ul")?.getAttribute("data-total")).toBe(String(10_000 * 40));
  });

  it("follows the page scroll when nothing around the list scrolls", () => {
    render(<Names count={10_000} />);
    act(() => {
      window.scrollY = 40 * 3000;
      fireEvent.scroll(window);
    });
    expect(screen.getByText("Name 3000")).toBeTruthy();
    expect(screen.queryByText("Name 0")).toBeNull();
  });

  it("follows its own box", () => {
    render(<Names count={10_000} scroller="box" />);
    const box = screen.getByTestId("box");
    Object.defineProperty(box, "clientHeight", { configurable: true, value: 400 });
    act(() => {
      box.scrollTop = 40 * 200;
      fireEvent.scroll(box);
    });
    expect(screen.getByText("Name 200")).toBeTruthy();
    expect(screen.getByText("Name 209")).toBeTruthy();
    expect(screen.queryByText("Name 0")).toBeNull();
  });

  it("uses measured heights for the rows after them", () => {
    const rect = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        const tall = this.dataset.index !== undefined ? 100 : 0;
        return {
          height: tall,
          width: 0,
          top: 0,
          left: 0,
          right: 0,
          bottom: tall,
          x: 0,
          y: 0,
          toJSON() {},
        } as DOMRect;
      });
    const { container } = render(<Names count={1000} />);
    // Every measured row is 100 high, and so are the ones guessed after them.
    expect(container.querySelector("ul")?.getAttribute("data-total")).toBe(String(1000 * 100));
    rect.mockRestore();
  });
});

type Item = { id: string; name: string };
const many: Item[] = Array.from({ length: 5000 }, (_, n) => ({ id: `i${n}`, name: `Item ${n}` }));

describe("Table virtualize, step 2", () => {
  it("virtualizes in the page's scroll without maxHeight", () => {
    const { container } = render(
      <Table
        aria-label="Stock"
        rows={many}
        columns={[{ key: "name", header: "Name" }]}
        virtualize
      />,
      { wrapper },
    );
    expect(container.querySelectorAll("tbody tr[aria-rowindex]").length).toBeLessThan(60);
    act(() => {
      window.scrollY = 49 * 2000;
      fireEvent.scroll(window);
    });
    expect(screen.getByText("Item 2000")).toBeTruthy();
    window.scrollY = 0;
  });

  it("keeps the focused row rendered when it scrolls away", () => {
    const { container } = render(
      <Table
        aria-label="Stock"
        rows={many}
        getRowId={(row) => row.id}
        columns={[{ key: "name", header: "Name" }]}
        selectable
        virtualize
        maxHeight={20}
      />,
      { wrapper },
    );
    const box = container.querySelector("table")?.parentElement as HTMLElement;
    Object.defineProperty(box, "clientHeight", { configurable: true, value: 400 });
    const control = container.querySelector(
      "tbody tr[data-index='1'] input, tbody tr[data-index='1'] [role=checkbox]",
    ) as HTMLElement;
    act(() => control.focus());
    expect(document.activeElement).toBe(control);
    act(() => {
      box.scrollTop = 49 * 3000;
      fireEvent.scroll(box);
    });
    expect(container.querySelector("tbody tr[data-index='1']")).toBeTruthy();
    expect(container.querySelector("tbody tr[data-index='3000']")).toBeTruthy();
    expect(container.querySelector("tbody tr[data-index='100']")).toBeNull();
  });

  it("scrolls to a row by id", () => {
    const ref = createRef<TableHandle>();
    const { container } = render(
      <Table
        aria-label="Stock"
        rows={many}
        getRowId={(row) => row.id}
        columns={[{ key: "name", header: "Name" }]}
        virtualize
        maxHeight={20}
        tableRef={ref}
      />,
      { wrapper },
    );
    const box = container.querySelector("table")?.parentElement as HTMLElement;
    Object.defineProperty(box, "clientHeight", { configurable: true, value: 400 });
    const scrollBy = vi.fn((options: ScrollToOptions) => {
      box.scrollTop += options.top ?? 0;
    });
    box.scrollBy = scrollBy as unknown as typeof box.scrollBy;
    act(() => {
      expect(ref.current?.scrollToRow("i1200", { align: "start" })).toBe(true);
    });
    expect(scrollBy).toHaveBeenCalledWith({ top: 1200 * 49, behavior: "instant" });
    expect(ref.current?.scrollToRow("nope")).toBe(false);
  });

  it("warns in development when a table renders over a thousand rows at once", () => {
    const env = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <Table
        aria-label="Stock"
        rows={many.slice(0, 1200)}
        columns={[{ key: "name", header: "Name" }]}
      />,
      {
        wrapper,
      },
    );
    expect(warn.mock.calls.some(([message]) => String(message).includes("virtualize"))).toBe(true);
    warn.mockRestore();
    process.env.NODE_ENV = env;
  });
});
