"use client";

import { RevealFx } from "@once-ui-system/fx";
import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * The Reveal accent: a section rises into place the first time it scrolls
 * into view. Reduced motion is RevealFx's own: the section is simply there.
 */
export function RevealOnView({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <RevealFx
      ref={ref}
      revealed={seen}
      duration={1000}
      delay={delay}
      translateY="16"
      fill
      direction="column"
      horizontal="center"
    >
      {children}
    </RevealFx>
  );
}
