import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReadingProgress, type ReadingProgressProps } from "../components/ReadingProgress";

const VIEWPORT = 800;
/** Where each element's last line is on the page, by id. */
const bottoms: Record<string, number> = { article: 2800, short: 500 };

const scrollTo = (y: number) =>
  act(() => {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    window.dispatchEvent(new Event("scroll"));
    vi.runAllTimers();
  });

const scale = () => {
  const bar = document.querySelector<HTMLElement>('body > [aria-hidden="true"] > *');
  return Number(bar?.style.transform.match(/scaleX\((.+)\)/)?.[1]);
};

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(window, "innerHeight", { value: VIEWPORT, configurable: true });
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  Object.defineProperty(document.documentElement, "scrollHeight", {
    value: 4800,
    configurable: true,
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    return { bottom: (bottoms[this.id] ?? 0) - window.scrollY } as DOMRect;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const Article = (props: ReadingProgressProps) => (
  <>
    <ReadingProgress {...props} />
    <article id="article">Text</article>
    <article id="short">Text</article>
  </>
);

describe("ReadingProgress", () => {
  it("fills as the article is read, and is full at its last line", () => {
    render(<Article target="#article" />);
    expect(scale()).toBe(0);
    scrollTo(1000);
    expect(scale()).toBe(0.5);
    scrollTo(2000);
    expect(scale()).toBe(1);
  });

  it("stays full below the article", () => {
    render(<Article target="#article" />);
    scrollTo(3500);
    expect(scale()).toBe(1);
  });

  it("takes a ref", () => {
    const WithRef = () => {
      const ref = useRef<HTMLElement>(null);
      return (
        <>
          <article id="article" ref={ref} />
          <ReadingProgress target={ref} />
        </>
      );
    };
    render(<WithRef />);
    scrollTo(500);
    expect(scale()).toBe(0.25);
  });

  it("follows the article when a navigation swaps it", () => {
    const Layout = ({ page }: { page: "first" | "second" | "none" }) => (
      <>
        <ReadingProgress target="#article" />
        {page !== "none" && <article key={page} id="article" />}
      </>
    );
    const { rerender } = render(<Layout page="first" />);
    scrollTo(1000);
    expect(scale()).toBe(0.5);
    rerender(<Layout page="second" />);
    scrollTo(500);
    expect(scale()).toBe(0.25);
    rerender(<Layout page="none" />);
    scrollTo(1000);
    expect(scale()).toBe(0);
  });

  it("measures the whole page without a target", () => {
    render(<Article />);
    scrollTo(1000);
    expect(scale()).toBe(0.25);
  });

  it("fills from the right in right-to-left text", () => {
    document.documentElement.dir = "rtl";
    render(<Article />);
    const bar = document.querySelector<HTMLElement>('body > [aria-hidden="true"] > *');
    expect(bar?.style.transformOrigin).toBe("right center");
    document.documentElement.removeAttribute("dir");
  });

  it("stays empty when the article fits on the screen", () => {
    render(<Article target="#short" />);
    expect(scale()).toBe(0);
  });

  it("is hidden from assistive technology and passes its props on", () => {
    render(<Article data-testid="track" className="mine" />);
    const track = document.querySelector('[data-testid="track"]');
    expect(track).toHaveAttribute("aria-hidden", "true");
    expect(track).toHaveClass("mine");
  });

  it("renders nothing on the server and cleans up after itself", () => {
    expect(renderToString(<ReadingProgress />)).toBe("");
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<Article />);
    unmount();
    expect(remove.mock.calls.map(([type]) => type)).toEqual(
      expect.arrayContaining(["scroll", "resize"]),
    );
    expect(document.querySelector('body > [aria-hidden="true"]')).toBeNull();
  });
});
