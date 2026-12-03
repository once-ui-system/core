// Layout check for the render gate: geometry defects that typecheck, build and
// a clean console all miss. Runs in the page at two widths (1440 and 390) and
// reports four kinds of defect:
//
//   overflow  the page scrolls sideways (document wider than the viewport)
//   clipped   text or controls cut off by an ancestor that hides overflow:
//             several of them hidden by `overflow: hidden | clip`, or a
//             scroll pane squeezed too small to show what it holds
//   overlap   in-flow text drawn over an in-flow image or media box that is
//             not its own background (an image that overflowed its box)
//   empty     a large visible surface (a card, a panel) with nothing in it
//   frame     (style, desktop, full-screen apps only) a region split off by a
//             one-sided border running most of the viewport, or a working
//             area flush to the viewport's edge or with square corners,
//             where the inset-pane rule asks for rounded panes with a gap
//
// Intended overlays are not defects: absolutely positioned badges and
// captions, text inside the media box it sits on, map markers, collapsed
// accordions, screen-reader-only text, offscreen carousel slides.
//
// Recorded on every render (gates.json `render.layout`). It gates only with
// `--layout-gate` or BENCH_LAYOUT_GATE=1 (off by default, so earlier results
// stay comparable); a failure then goes to the repair loop like any gate.
// `frame` findings are a style rule, not a defect: always recorded, and they
// gate only with `--frame-gate` or BENCH_FRAME_GATE=1.

export const LAYOUT_VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
];

// Calibrated on leaderboard-3.3.0 and bench-3.2.0 (see the calibration notes).
export const LAYOUT_THRESHOLDS = {
  overflowPx: 4, // the page may be this much wider than the viewport
  clippedElements: 3, // text/controls at least half hidden by overflow: hidden
  clippedFraction: 0.5,
  squeezedPanePx: 48, // a scroll pane narrower (or lower) than this, holding text
  overlapPx: 300, // area of text drawn over a media box
  overlapElements: 2,
  emptyAreaFraction: 0.06, // of the viewport's area
  emptyMinSide: 120,
  frameMinViewport: 1024, // the frame check runs at desktop widths only
  frameRuleFraction: 0.6, // a one-sided border at least this share of the viewport
  framePaneFraction: 0.3, // the working area covers at least this share of it
  frameInsetPx: 4, // a pane this close to the viewport's edge is flush
};

export const layoutGateOn = () =>
  process.argv.includes("--layout-gate") || process.env.BENCH_LAYOUT_GATE === "1";

export const frameGateOn = () =>
  process.argv.includes("--frame-gate") || process.env.BENCH_FRAME_GATE === "1";

/** Runs in the page. Returns the findings; `defects` are the ones that gate. */
function inPage(T) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const all = [...document.body.querySelectorAll("*")];
  const cs = new Map();
  const style = (el) => {
    let s = cs.get(el);
    if (!s) {
      s = getComputedStyle(el);
      cs.set(el, s);
    }
    return s;
  };
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "META", "LINK", "BR", "OPTION"]);
  const MEDIA = new Set(["IMG", "VIDEO", "CANVAS", "PICTURE", "IFRAME"]);
  const CONTROL = new Set(["INPUT", "TEXTAREA", "SELECT", "BUTTON"]);
  const describe = (el) => {
    const id = el.id ? `#${el.id}` : "";
    const cls = typeof el.className === "string" && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
    const text = (el.innerText ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` "${text}"` : ""}`;
  };
  // Hidden by the page on purpose: not rendered, transparent, aria-hidden,
  // inert, or inside a closed <details>.
  const hiddenMemo = new Map();
  const hidden = (el) => {
    if (!el || el === document.documentElement) return false;
    if (hiddenMemo.has(el)) return hiddenMemo.get(el);
    const s = style(el);
    const h =
      s.display === "none" ||
      s.visibility === "hidden" ||
      s.visibility === "collapse" ||
      Number(s.opacity) < 0.05 ||
      el.getAttribute("aria-hidden") === "true" ||
      el.hasAttribute("inert") ||
      el.getAttribute("role") === "tooltip" ||
      hidden(el.parentElement);
    hiddenMemo.set(el, h);
    return h;
  };
  const ownText = (el) => {
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true;
    return false;
  };
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
  };
  const area = (r) => Math.max(0, r.w) * Math.max(0, r.h);
  const intersect = (a, b) => {
    const x = Math.max(a.x, b.x);
    const y = Math.max(a.y, b.y);
    const r = Math.min(a.x + a.w, b.x + b.w);
    const btm = Math.min(a.y + a.h, b.y + b.h);
    return { x, y, w: Math.max(0, r - x), h: Math.max(0, btm - y) };
  };
  const isMedia = (el, s, r) => {
    if (MEDIA.has(el.tagName)) return r.w >= 32 && r.h >= 32;
    if (el.tagName === "svg") return r.w >= 48 && r.h >= 48;
    if (el.getAttribute("role") === "img") return r.w >= 32 && r.h >= 32;
    return s.backgroundImage !== "none" && r.w >= 48 && r.h >= 48 && !(el.innerText ?? "").trim();
  };
  const outOfFlow = (s) => s.position === "absolute" || s.position === "fixed";

  // 1. Horizontal page overflow.
  // What the visitor can actually scroll sideways: a body that hides its
  // overflow-x reports a wide scrollWidth and still does not move.
  // The viewport takes html's overflow, or body's when html's is visible;
  // hidden there still scrolls from script, so it is read first.
  const se = document.scrollingElement ?? document.documentElement;
  const htmlX = style(document.documentElement).overflowX;
  const viewportX = htmlX !== "visible" ? htmlX : style(document.body).overflowX;
  let overflowPx = 0;
  if (viewportX !== "hidden" && viewportX !== "clip") {
    window.scrollTo(se.scrollWidth, sy);
    overflowPx = Math.max(0, Math.round(window.scrollX));
    window.scrollTo(sx, sy);
  }
  const overflowers = [];
  if (overflowPx > T.overflowPx) {
    for (const el of all) {
      if (SKIP.has(el.tagName) || hidden(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > vw + T.overflowPx && r.width > 0 && r.height > 0) overflowers.push({ el, w: r.right - vw });
    }
    // Report the outermost culprits.
    const set = new Set(overflowers.map((o) => o.el));
    overflowers.splice(0, overflowers.length, ...overflowers.filter((o) => !set.has(o.el.parentElement)));
  }

  // Content: text-bearing elements, media and controls.
  const content = [];
  for (const el of all) {
    if (SKIP.has(el.tagName)) continue;
    const isText = ownText(el);
    const isCtl = CONTROL.has(el.tagName);
    const r0 = el.getBoundingClientRect();
    if (r0.width < 2 || r0.height < 2) continue;
    const s = style(el);
    const media = isMedia(el, s, { w: r0.width, h: r0.height });
    if (!isText && !isCtl && !media) continue;
    if (hidden(el)) continue;
    content.push({ el, s, r: rectOf(el), isText, isCtl, media });
  }

  // 2. Clipping by ancestors.
  const clipped = [];
  const squeezed = new Map();
  for (const c of content) {
    if (!c.isText && !c.isCtl) continue;
    let vis = c.r;
    let by = null;
    let byScroll = null;
    for (let a = c.el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const s = style(a);
      // A map is a viewport onto a larger world: its markers and controls clip by design.
      if (/\b(maplibregl-map|mapboxgl-map|leaflet-container)\b/.test(typeof a.className === "string" ? a.className : "")) {
        vis = null;
        break;
      }
      const ox = s.overflowX;
      const oy = s.overflowY;
      if (ox === "visible" && oy === "visible") {
        if (outOfFlow(s) && s.position === "fixed") break;
        continue;
      }
      const ar = rectOf(a);
      // sr-only boxes and collapsed sections (accordion, closed panel) hide on purpose.
      if (ar.w <= 4 || ar.h <= 4) {
        vis = null;
        break;
      }
      const bl = parseFloat(s.borderLeftWidth) || 0;
      const bt = parseFloat(s.borderTopWidth) || 0;
      const box = { x: ar.x + bl, y: ar.y + bt, w: a.clientWidth, h: a.clientHeight };
      const scrolls = (v) => v === "auto" || v === "scroll";
      // A scroll pane too small to show what it holds (an inspector 20 px wide).
      if ((scrolls(ox) && a.clientWidth < T.squeezedPanePx && a.scrollWidth > a.clientWidth + 8) ||
          (scrolls(oy) && a.clientHeight < T.squeezedPanePx / 2 && a.scrollHeight > a.clientHeight + 8)) {
        byScroll = a;
      }
      // A scroll pane brings what it holds into view: place the element where
      // scrolling would show it (inside the pane's box), then keep clipping by
      // the boxes around the pane, which no scroll reaches.
      if (scrolls(ox) || scrolls(oy)) {
        const into = (p, len, start, size) => {
          if (len > size || p < start) return [start, len];
          return p + len > start + size ? [start + size - len, len] : [p, len];
        };
        vis = { ...vis };
        if (scrolls(ox)) [vis.x, vis.w] = into(vis.x, vis.w, box.x, box.w);
        if (scrolls(oy)) [vis.y, vis.h] = into(vis.y, vis.h, box.y, box.h);
      }
      // A scroll pane cuts only what is larger than the pane itself (a long
      // clip on a timeline): by design, so only hidden overflow counts here.
      const clipX = ox === "hidden" || ox === "clip";
      const clipY = oy === "hidden" || oy === "clip";
      if (!clipX && !clipY) continue;
      const next = {
        x: clipX ? Math.max(vis.x, box.x) : vis.x,
        y: clipY ? Math.max(vis.y, box.y) : vis.y,
        w: 0,
        h: 0,
      };
      next.w = Math.max(0, (clipX ? Math.min(vis.x + vis.w, box.x + box.w) : vis.x + vis.w) - next.x);
      next.h = Math.max(0, (clipY ? Math.min(vis.y + vis.h, box.y + box.h) : vis.y + vis.h) - next.y);
      if (area(next) < area(vis) - 1) by = a;
      vis = next;
      if (s.position === "fixed") break;
    }
    if (byScroll) squeezed.set(byScroll, (squeezed.get(byScroll) ?? 0) + 1);
    if (!vis || !by) continue;
    const hiddenFrac = 1 - area(vis) / area(c.r);
    if (hiddenFrac < T.clippedFraction) continue;
    // A carousel's offscreen slide or a marquee's copy: moved by a transform
    // inside the clip box, hidden whole along x.
    let moved = false;
    for (let a = c.el; a && a !== by; a = a.parentElement) {
      const t = style(a).transform;
      if (t && t !== "none") moved = true;
      if (style(a).animationName && style(a).animationName !== "none") moved = true;
    }
    if (moved) continue;
    clipped.push({ el: c.el, by, hiddenFrac });
  }

  // 3. In-flow text over in-flow media that is not its own background.
  const overlaps = [];
  const mediaBoxes = content.filter((c) => c.media);
  const inFlowUpTo = (el, stop) => {
    for (let a = el; a && a !== stop; a = a.parentElement) if (outOfFlow(style(a))) return false;
    return true;
  };
  const commonAncestor = (a, b) => {
    const seen = new Set();
    for (let x = a; x; x = x.parentElement) seen.add(x);
    for (let y = b; y; y = y.parentElement) if (seen.has(y)) return y;
    return document.body;
  };
  const inMap = (el) => Boolean(el.closest(".maplibregl-map, .mapboxgl-map, .leaflet-container"));
  for (const t of content) {
    if (!t.isText || inMap(t.el)) continue;
    for (const m of mediaBoxes) {
      if (m.el === t.el || m.el.contains(t.el) || t.el.contains(m.el)) continue;
      const i = intersect(t.r, m.r);
      if (area(i) < T.overlapPx) continue;
      const ca = commonAncestor(t.el, m.el);
      if (!inFlowUpTo(t.el, ca) || !inFlowUpTo(m.el, ca)) continue;
      overlaps.push({ el: t.el, media: m.el, px: Math.round(area(i)) });
      break;
    }
  }

  // 4. Large visible surfaces with nothing in them.
  const empty = [];
  const minArea = T.emptyAreaFraction * vw * vh;
  const surface = (s) =>
    (s.backgroundColor && s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent") ||
    (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none" && parseFloat(s.borderLeftWidth) > 0) ||
    (s.boxShadow && s.boxShadow !== "none");
  for (const el of all) {
    if (SKIP.has(el.tagName) || el === document.body) continue;
    const r0 = el.getBoundingClientRect();
    if (r0.width < T.emptyMinSide || r0.height < T.emptyMinSide || r0.width * r0.height < minArea) continue;
    if (r0.width >= vw - 2 && r0.height >= vh - 2) continue; // the page frame itself
    const s = style(el);
    if (!surface(s) || hidden(el)) continue;
    if (isMedia(el, s, { w: r0.width, h: r0.height })) continue;
    // Part of a drawing: a shape inside an image, an illustration or an SVG.
    if (s.display.startsWith("inline") || el.closest("[role=img], svg, picture, canvas")) continue;
    if (mediaBoxes.some((m) => m.el !== el && m.el.contains(el))) continue;
    const r = rectOf(el);
    const has = content.some((c) => (c.el === el || el.contains(c.el)) && area(intersect(c.r, r)) > 4);
    if (has) continue;
    // Something drawn over it (an absolutely placed child elsewhere in the tree)?
    const cx = r0.left + r0.width / 2;
    const cy = r0.top + r0.height / 2;
    if (cy >= 0 && cy <= vh && cx >= 0 && cx <= vw) {
      const top = document.elementFromPoint(cx, cy);
      if (top && top !== el && !el.contains(top)) continue;
    }
    empty.push({ el, w: Math.round(r0.width), h: Math.round(r0.height) });
  }
  // Outermost empty surfaces only.
  const emptySet = new Set(empty.map((e) => e.el));
  const emptyTop = empty.filter((e) => {
    for (let a = e.el.parentElement; a; a = a.parentElement) if (emptySet.has(a)) return false;
    return true;
  });

  // 5. Inset panes (style): a full-screen app at desktop width should frame
  // its working area as a rounded pane inset from the edges, not split the
  // screen with one-sided borders.
  const frame = [];
  const fullScreen = document.documentElement.scrollHeight <= vh + 4 && vw >= T.frameMinViewport;
  if (fullScreen) {
    const px = (v) => parseFloat(v) || 0;
    const drawn = (s, side) => px(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && !/rgba\(\d+, \d+, \d+, 0\)/.test(s[`border${side}Color`]);
    const opaque = (s) => s.backgroundColor && s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent";
    const rules = [];
    let pane = null;
    for (const el of all) {
      if (SKIP.has(el.tagName) || el === document.body || hidden(el) || inMap(el)) continue;
      const r0 = el.getBoundingClientRect();
      if (r0.width < 2 || r0.height < 2) continue;
      const s = style(el);
      const sides = ["Top", "Right", "Bottom", "Left"].filter((side) => drawn(s, side));
      if (sides.length && sides.length < 4) {
        const vertical = sides.some((side) => side === "Left" || side === "Right");
        const span = vertical ? r0.height / vh : r0.width / vw;
        if (span >= T.frameRuleFraction) rules.push({ el, side: sides[0].toLowerCase() });
      }
      const a = r0.width * r0.height;
      if (opaque(s) && a >= T.framePaneFraction * vw * vh && !(r0.width >= vw - 2 && r0.height >= vh - 2)) {
        if (!pane || a > pane.a) pane = { el, r: r0, s, a };
      }
    }
    const outer = rules.filter((x) => !rules.some((y) => y !== x && y.el.contains(x.el)));
    if (outer.length) frame.push(`frame: ${outer.length} regions split by a one-sided border across the screen (${outer.slice(0, 3).map((x) => `${x.side} on ${describe(x.el)}`).join("; ")}); use a gap and rounded panes`);
    if (pane) {
      const flush = pane.r.left < T.frameInsetPx || pane.r.right > vw - T.frameInsetPx || pane.r.bottom > vh - T.frameInsetPx;
      const square = px(pane.s.borderTopLeftRadius) < 4 && px(pane.s.borderTopRightRadius) < 4;
      if (flush || square) frame.push(`frame: the working area ${describe(pane.el)} ${Math.round(pane.r.width)}x${Math.round(pane.r.height)} is ${[flush && "flush to the viewport's edge", square && "square-cornered"].filter(Boolean).join(" and ")}; inset it as a rounded pane`);
    }
  }

  const defects = [];
  if (overflowPx > T.overflowPx) {
    defects.push(`overflow: the page is ${overflowPx}px wider than the ${vw}px viewport (${overflowers.slice(0, 3).map((o) => describe(o.el)).join("; ")})`);
  }
  const squeezedPanes = [...squeezed.entries()].filter(([, n]) => n >= 1);
  if (clipped.length >= T.clippedElements) {
    const groups = new Map();
    for (const c of clipped) groups.set(c.by, (groups.get(c.by) ?? 0) + 1);
    const worst = [...groups.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
    defects.push(`clipped: ${clipped.length} text or control elements are more than half hidden by an ancestor with overflow hidden (${worst.map(([el, n]) => `${n} in ${describe(el)} ${Math.round(el.clientWidth)}x${Math.round(el.clientHeight)}`).join("; ")})`);
  }
  for (const [el, n] of squeezedPanes) {
    defects.push(`clipped: a scroll pane is ${el.clientWidth}x${el.clientHeight}px, too small for the ${n} text or control elements in it (${describe(el)})`);
  }
  if (overlaps.length >= T.overlapElements) {
    defects.push(`overlap: ${overlaps.length} text elements are drawn over an image or media box (${overlaps.slice(0, 3).map((o) => `${describe(o.el)} over ${describe(o.media)}`).join("; ")})`);
  }
  if (emptyTop.length) {
    defects.push(`empty: ${emptyTop.length} large surfaces render with nothing in them (${emptyTop.slice(0, 3).map((e) => `${describe(e.el)} ${e.w}x${e.h}`).join("; ")})`);
  }
  return {
    width: vw,
    overflow_px: overflowPx,
    clipped: clipped.length,
    samples: {
      clipped: clipped.slice(0, 8).map((c) => `${describe(c.el)} ${Math.round(c.hiddenFrac * 100)}% by ${describe(c.by)} [${style(c.by).overflowX}/${style(c.by).overflowY}]`),
      overlaps: overlaps.slice(0, 4).map((o) => `${describe(o.el)} over ${describe(o.media)} ${o.px}px`),
      empty: emptyTop.slice(0, 4).map((e) => `${describe(e.el)} ${e.w}x${e.h}`),
    },
    squeezed_panes: squeezedPanes.length,
    overlaps: overlaps.length,
    empty: emptyTop.length,
    full_screen: fullScreen,
    frame,
    defects,
  };
}

/** The layout findings for the page as it is now. */
export async function layoutCheck(page, thresholds = LAYOUT_THRESHOLDS) {
  return page.evaluate(inPage, thresholds);
}
