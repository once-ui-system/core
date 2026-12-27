"use client";

import { lazy, type RefObject, Suspense, useEffect, useState } from "react";

// The bend at the rim (Chromium), loaded only once a glass panel shows.
const GlassFilter = lazy(() => import("./liquidGlass.js"));

/**
 * The bend of a `background="floating"` element under the glass surface style.
 * The stylesheet draws the glass itself; this reads the element's own
 * `--floating-bend` (unset in the other styles, and for people who ask for
 * less transparency) and adds the refraction where the browser paints one.
 */
export function FloatingGlass({ target }: { target: RefObject<HTMLElement | null> }) {
  const [bend, setBend] = useState(0);

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const read = () =>
      setBend(Number.parseFloat(getComputedStyle(el).getPropertyValue("--floating-bend")) || 0);
    // A style panel changes the surface while the panel is on screen.
    const observer = new MutationObserver(read);
    // A frame later: a panel in a portal takes its StyleScope's attributes
    // after it mounts.
    const frame = requestAnimationFrame(() => {
      read();
      const scope = el.closest("[data-surface]");
      for (const node of new Set([document.documentElement, scope])) {
        if (node) observer.observe(node, { attributeFilter: ["data-surface"] });
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [target]);

  if (!bend) return null;
  return (
    <Suspense fallback={null}>
      <GlassFilter target={target} refraction={bend} blur={8} saturation={1.6} />
    </Suspense>
  );
}
