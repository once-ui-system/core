/**
 * Runs core's positioning engine and Floating UI side by side on the same
 * elements and lists every placement where they disagree. Bundled and run in
 * Chromium by `run.mjs`.
 */
import * as theirs from "@floating-ui/dom";
import * as ours from "../../src/internal/floating";

type Placement = ours.Placement;
const PLACEMENTS: Placement[] = [
  "top",
  "top-start",
  "top-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
  "right",
  "right-start",
  "right-end",
];

type Lib = typeof ours | typeof theirs;
const STACKS: Record<string, (lib: Lib) => unknown[]> = {
  dropdown: (lib) => [
    lib.offset(4),
    lib.flip(),
    lib.shift(),
    lib.size({
      apply({ availableWidth, availableHeight, elements }: any) {
        elements.floating.style.maxWidth = `${availableWidth}px`;
        elements.floating.style.maxHeight = `${availableHeight}px`;
      },
    }),
  ],
  submenu: (lib) => [
    lib.offset({ mainAxis: 4, crossAxis: -5 }),
    lib.flip({ fallbackAxisSideDirection: "start" }),
    lib.shift({ padding: 8 }),
    lib.size({
      apply({ availableHeight, elements }: any) {
        elements.floating.style.maxHeight = `${Math.max(availableHeight, 120)}px`;
      },
    }),
  ],
  tooltip: (lib) => [lib.flip(), lib.shift()],
};

interface Scene {
  name: string;
  build: () => { reference: HTMLElement; floating: HTMLElement; cleanup: () => void };
}

function box(style: Partial<CSSStyleDeclaration>, parent: HTMLElement = document.body) {
  const el = document.createElement("div");
  Object.assign(el.style, style);
  parent.appendChild(el);
  return el;
}

function scenes(): Scene[] {
  const out: Scene[] = [];
  const spots = [5, 300, 690];
  const rows = [5, 280, 560];
  const sizes = [
    [160, 200],
    [320, 520],
    [60, 20],
  ];
  for (const left of spots) {
    for (const top of rows) {
      for (const [w, h] of sizes) {
        out.push({
          name: `body ref@${left},${top} panel ${w}x${h}`,
          build: () => {
            const reference = box({
              position: "absolute",
              left: `${left}px`,
              top: `${top + window.scrollY}px`,
              width: "100px",
              height: "32px",
            });
            const floating = box({
              position: "absolute",
              left: "0",
              top: "0",
              width: `${w}px`,
              height: `${h}px`,
              overflow: "auto",
            });
            return {
              reference,
              floating,
              cleanup: () => {
                reference.remove();
                floating.remove();
              },
            };
          },
        });
      }
    }
  }
  out.push({
    name: "ref in a scrolled pane",
    build: () => {
      const pane = box({
        position: "absolute",
        left: "100px",
        top: "100px",
        width: "300px",
        height: "200px",
        overflow: "auto",
      });
      box({ height: "900px" }, pane);
      const reference = box(
        { position: "absolute", left: "40px", top: "400px", width: "120px", height: "30px" },
        pane,
      );
      pane.scrollTop = 320;
      const floating = box({
        position: "absolute",
        left: "0",
        top: "0",
        width: "180px",
        height: "240px",
      });
      return {
        reference,
        floating,
        cleanup: () => {
          pane.remove();
          floating.remove();
        },
      };
    },
  });
  out.push({
    name: "ref under a transformed, scaled parent",
    build: () => {
      const parent = box({
        position: "absolute",
        left: "200px",
        top: "150px",
        width: "300px",
        height: "200px",
        transform: "scale(0.8) translateX(20px)",
      });
      const reference = box(
        { position: "absolute", left: "10px", top: "20px", width: "120px", height: "30px" },
        parent,
      );
      const floating = box({
        position: "absolute",
        left: "0",
        top: "0",
        width: "200px",
        height: "160px",
      });
      return {
        reference,
        floating,
        cleanup: () => {
          parent.remove();
          floating.remove();
        },
      };
    },
  });
  out.push({
    name: "panel inside a positioned, clipping card",
    build: () => {
      const card = box({
        position: "relative",
        margin: "80px 0 0 120px",
        width: "360px",
        height: "260px",
        overflow: "hidden",
        border: "3px solid black",
      });
      const reference = box(
        { position: "absolute", left: "20px", top: "200px", width: "100px", height: "30px" },
        card,
      );
      const floating = box(
        { position: "absolute", left: "0", top: "0", width: "150px", height: "120px" },
        card,
      );
      return { reference, floating, cleanup: () => card.remove() };
    },
  });
  return out;
}

const close = (a: number, b: number) => Math.abs(a - b) < 0.01;

export async function run(options: { rtl: boolean; scroll: number }) {
  document.documentElement.dir = options.rtl ? "rtl" : "ltr";
  window.scrollTo(0, options.scroll);
  const misses: string[] = [];
  let runs = 0;
  for (const scene of scenes()) {
    for (const placement of PLACEMENTS) {
      for (const [stack, middleware] of Object.entries(STACKS)) {
        for (const strategy of ["absolute", "fixed"] as const) {
          const { reference, floating, cleanup } = scene.build();
          floating.style.position = strategy;
          const style0 = floating.getAttribute("style") ?? "";
          const want = await theirs.computePosition(reference, floating, {
            placement,
            strategy,
            middleware: middleware(theirs) as any,
          });
          const wantStyle = floating.getAttribute("style");
          floating.setAttribute("style", style0);
          const got = ours.computePosition(reference, floating, {
            placement,
            strategy,
            middleware: middleware(ours) as any,
          });
          const gotStyle = floating.getAttribute("style");
          cleanup();
          runs++;
          const label = `${scene.name} | ${placement} | ${stack} | ${strategy}${options.rtl ? " | rtl" : ""} | scroll ${options.scroll}`;
          if (!close(want.x, got.x) || !close(want.y, got.y) || want.placement !== got.placement) {
            misses.push(
              `${label}: ours ${got.placement} ${got.x},${got.y} vs ${want.placement} ${want.x},${want.y}`,
            );
          } else if (wantStyle !== gotStyle) {
            misses.push(`${label}: style ${gotStyle} vs ${wantStyle}`);
          } else if (JSON.stringify(want.middlewareData) !== JSON.stringify(got.middlewareData)) {
            misses.push(
              `${label}: data ${JSON.stringify(got.middlewareData)} vs ${JSON.stringify(want.middlewareData)}`,
            );
          }
        }
      }
    }
  }
  return { runs, misses };
}

(window as any).runParity = run;
