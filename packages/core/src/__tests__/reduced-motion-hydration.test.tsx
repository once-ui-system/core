import { act, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * useReducedMotion read the device's cores in its first render. The server
 * never sees a low-end device, so on a two-core machine (a CI runner, a cheap
 * phone) anything drawn only while animating, such as TiltFx's light, was in
 * the server's HTML but not in the browser's first render: React #418.
 */

afterEach(() => {
  vi.restoreAllMocks();
});

function Probe() {
  const { shouldAnimate } = useReducedMotion();
  return <div>{shouldAnimate ? <span data-testid="light">light</span> : null}</div>;
}

describe("useReducedMotion on a two-core device", () => {
  it("hydrates like the server, then stops animating", async () => {
    const cores = vi.spyOn(navigator, "hardwareConcurrency", "get").mockReturnValue(8);
    const html = renderToString(<Probe />);
    expect(html).toContain("light");
    cores.mockReturnValue(2);

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const recoverable = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, <Probe />, { onRecoverableError: recoverable });
    });
    expect(recoverable).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    await waitFor(() => expect(container.textContent).not.toContain("light"));
    act(() => root?.unmount());
    container.remove();
  });
});
