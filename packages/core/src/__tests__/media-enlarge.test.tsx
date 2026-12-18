import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Column } from "../components/Column";
import { Media } from "../components/Media";
import { LayoutProvider } from "../contexts/LayoutProvider";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

describe("Media enlarge", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const openIt = () => {
    fireEvent.click(screen.getByRole("button", { name: "Enlarge image: Hammer" }));
    // The layer mounts at the media's place, then zooms on the next frame.
    act(() => {
      vi.advanceTimersByTime(50);
    });
  };

  // An `overflow: hidden` scroll pane clipped the zoomed image to its own box,
  // as in a chat on a phone: the enlarged view must live on <body>.
  it("draws the enlarged image on body, outside a clipping parent", () => {
    const { container } = render(
      <Column overflow="hidden" data-testid="pane">
        <Media src="/hammer.jpg" alt="Hammer" enlarge aspectRatio="4 / 3" />
      </Column>,
      { wrapper: wrap },
    );
    openIt();

    const layer = document.querySelector("[data-media-enlarged]") as HTMLElement;
    expect(layer).toBeTruthy();
    expect(container.contains(layer)).toBe(false);
    expect(layer.parentElement).toBe(document.body);
    expect(layer.querySelector("img")).toHaveAttribute("alt", "Hammer");
    expect(document.querySelector("[data-media-backdrop]")?.parentElement).toBe(document.body);

    // The media keeps its place in the pane while it is enlarged.
    const inPlace = container.querySelector("[aria-expanded]") as HTMLElement;
    expect(inPlace).toHaveAttribute("aria-label", "Enlarge image: Hammer");
    expect(inPlace).toHaveAttribute("aria-expanded", "true");
    expect(inPlace.style.visibility).toBe("hidden");
  });

  it("closes with Escape and gives focus back to the media", () => {
    render(<Media src="/hammer.jpg" alt="Hammer" enlarge aspectRatio="4 / 3" />, {
      wrapper: wrap,
    });
    openIt();
    const layer = screen.getByRole("button", { name: "Close enlarged image" });
    expect(document.activeElement).toBe(layer);

    fireEvent.keyDown(document, { key: "Escape" });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(document.querySelector("[data-media-enlarged]")).toBeNull();
    const media = screen.getByRole("button", { name: "Enlarge image: Hammer" });
    expect(media).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(media);
  });

  it("closes from the enlarged image itself", () => {
    render(<Media src="/hammer.jpg" alt="Hammer" enlarge aspectRatio="4 / 3" />, {
      wrapper: wrap,
    });
    openIt();
    fireEvent.click(screen.getByRole("button", { name: "Close enlarged image" }));
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(document.querySelector("[data-media-enlarged]")).toBeNull();
  });
});
