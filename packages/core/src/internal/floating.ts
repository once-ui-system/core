/**
 * Positions a floating panel (Dropdown, Submenu, a portalled Animation) next
 * to its trigger, so core needs no positioning dependency.
 *
 * The model is Floating UI's, and so is the arithmetic: the same middleware
 * shape (`{ name, fn(state) }` returning `{ x, y, data, reset }`), the same
 * `offset`, `flip`, `shift` and `size`, the same clipping and offset-parent
 * rules and the same `autoUpdate` triggers, run synchronously. What core does
 * not use is left out: arrows, `inline`, `hide`, `autoPlacement`, `limitShift`,
 * custom platforms and iframes. A parity test runs both side by side.
 *
 * Adapted from Floating UI (https://github.com/floating-ui/floating-ui):
 *
 * MIT License
 *
 * Copyright (c) 2021-present Floating UI contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

import type { Alignment, Placement, Side } from "../types.js";

export type { Alignment, Placement, Side };
export type Strategy = "absolute" | "fixed";
type Axis = "x" | "y";
type Length = "width" | "height";

export interface Coords {
  x: number;
  y: number;
}
export interface Dimensions {
  width: number;
  height: number;
}
export type Rect = Coords & Dimensions;
export interface ClientRect extends Rect {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export type SideObject = Record<Side, number>;
export type Padding = number | Partial<SideObject>;

export interface ElementRects {
  reference: Rect;
  floating: Rect;
}

export interface MiddlewareData {
  [key: string]: any;
}

export interface MiddlewareState extends Coords {
  initialPlacement: Placement;
  placement: Placement;
  strategy: Strategy;
  middlewareData: MiddlewareData;
  rects: ElementRects;
  elements: { reference: Element; floating: HTMLElement };
}

export interface MiddlewareReturn extends Partial<Coords> {
  data?: Record<string, any>;
  reset?: boolean | { placement?: Placement; rects?: true | ElementRects };
}

export interface Middleware {
  name: string;
  options?: unknown;
  fn: (state: MiddlewareState) => MiddlewareReturn;
}

export interface ComputePositionReturn extends Coords {
  placement: Placement;
  strategy: Strategy;
  middlewareData: MiddlewareData;
}

// ---- placement helpers -----------------------------------------------------

const OPPOSITE_SIDE: Record<Side, Side> = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom",
};

const clamp = (start: number, value: number, end: number) => Math.max(start, Math.min(value, end));
const getSide = (placement: Placement) => placement.split("-")[0] as Side;
const getAlignment = (placement: Placement) => placement.split("-")[1] as Alignment | undefined;
const getOppositeAxis = (axis: Axis): Axis => (axis === "x" ? "y" : "x");
const getAxisLength = (axis: Axis): Length => (axis === "y" ? "height" : "width");
const getSideAxis = (placement: Placement): Axis =>
  getSide(placement) === "top" || getSide(placement) === "bottom" ? "y" : "x";
const getAlignmentAxis = (placement: Placement) => getOppositeAxis(getSideAxis(placement));
const getOppositePlacement = <T extends string>(placement: T): T => {
  const side = placement.split("-")[0] as Side;
  return (OPPOSITE_SIDE[side] + placement.slice(side.length)) as T;
};
const getOppositeAlignmentPlacement = (placement: Placement): Placement =>
  (placement.includes("start")
    ? placement.replace("start", "end")
    : placement.replace("end", "start")) as Placement;

function getAlignmentSides(placement: Placement, rects: ElementRects, rtl = false): [Side, Side] {
  const alignment = getAlignment(placement);
  const alignmentAxis = getAlignmentAxis(placement);
  const length = getAxisLength(alignmentAxis);
  let mainAlignmentSide: Side =
    alignmentAxis === "x"
      ? alignment === (rtl ? "end" : "start")
        ? "right"
        : "left"
      : alignment === "start"
        ? "bottom"
        : "top";
  if (rects.reference[length] > rects.floating[length]) {
    mainAlignmentSide = getOppositePlacement(mainAlignmentSide);
  }
  return [mainAlignmentSide, getOppositePlacement(mainAlignmentSide)];
}

function getExpandedPlacements(placement: Placement): Placement[] {
  const opposite = getOppositePlacement(placement);
  return [
    getOppositeAlignmentPlacement(placement),
    opposite,
    getOppositeAlignmentPlacement(opposite),
  ];
}

function getSideList(side: Side, isStart: boolean, rtl?: boolean): Side[] {
  switch (side) {
    case "top":
    case "bottom":
      if (rtl) return isStart ? ["right", "left"] : ["left", "right"];
      return isStart ? ["left", "right"] : ["right", "left"];
    case "left":
    case "right":
      return isStart ? ["top", "bottom"] : ["bottom", "top"];
    default:
      return [];
  }
}

function getOppositeAxisPlacements(
  placement: Placement,
  flipAlignment: boolean,
  direction: "none" | Alignment,
  rtl?: boolean,
): Placement[] {
  const alignment = getAlignment(placement);
  let list: Placement[] = getSideList(getSide(placement), direction === "start", rtl);
  if (alignment) {
    list = list.map((side) => `${side}-${alignment}` as Placement);
    if (flipAlignment) list = list.concat(list.map(getOppositeAlignmentPlacement));
  }
  return list;
}

function getPaddingObject(padding: Padding): SideObject {
  return typeof padding === "number"
    ? { top: padding, right: padding, bottom: padding, left: padding }
    : { top: 0, right: 0, bottom: 0, left: 0, ...padding };
}

function rectToClientRect({ x, y, width, height }: Rect): ClientRect {
  return { width, height, x, y, top: y, left: x, right: x + width, bottom: y + height };
}

function computeCoordsFromPlacement(
  { reference, floating }: ElementRects,
  placement: Placement,
  rtl?: boolean,
): Coords {
  const sideAxis = getSideAxis(placement);
  const alignmentAxis = getAlignmentAxis(placement);
  const alignLength = getAxisLength(alignmentAxis);
  const side = getSide(placement);
  const isVertical = sideAxis === "y";
  const commonX = reference.x + reference.width / 2 - floating.width / 2;
  const commonY = reference.y + reference.height / 2 - floating.height / 2;
  const commonAlign = reference[alignLength] / 2 - floating[alignLength] / 2;
  let coords: Coords;
  switch (side) {
    case "top":
      coords = { x: commonX, y: reference.y - floating.height };
      break;
    case "bottom":
      coords = { x: commonX, y: reference.y + reference.height };
      break;
    case "right":
      coords = { x: reference.x + reference.width, y: commonY };
      break;
    case "left":
      coords = { x: reference.x - floating.width, y: commonY };
      break;
    default:
      coords = { x: reference.x, y: reference.y };
  }
  const alignment = getAlignment(placement);
  if (alignment) {
    coords[alignmentAxis] +=
      commonAlign * (alignment === "end" ? 1 : -1) * (rtl && isVertical ? -1 : 1);
  }
  return coords;
}

// ---- DOM -------------------------------------------------------------------

type OffsetParent = Element | Window;

const getWindow = (node: Node | Window | null | undefined): Window =>
  (node as Node | null)?.ownerDocument?.defaultView || window;
/** The element constructors of the window a node lives in. */
type Realm = Window & {
  Node: typeof Node;
  Element: typeof Element;
  HTMLElement: typeof HTMLElement;
  ShadowRoot: typeof ShadowRoot;
};
const realm = (value: unknown) => getWindow(value as Node) as Realm;
const isNode = (value: unknown): value is Node =>
  typeof window !== "undefined" && (value instanceof Node || value instanceof realm(value).Node);
const isElement = (value: unknown): value is Element =>
  typeof window !== "undefined" &&
  (value instanceof Element || value instanceof realm(value).Element);
const isHTMLElement = (value: unknown): value is HTMLElement =>
  typeof window !== "undefined" &&
  (value instanceof HTMLElement || value instanceof realm(value).HTMLElement);
const isShadowRoot = (value: unknown): value is ShadowRoot =>
  typeof window !== "undefined" &&
  typeof ShadowRoot !== "undefined" &&
  (value instanceof ShadowRoot || value instanceof realm(value).ShadowRoot);
const getNodeName = (node: unknown) =>
  isNode(node) ? (node.nodeName || "").toLowerCase() : "#document";
const getDocumentElement = (node: unknown): HTMLElement =>
  ((isNode(node) ? node.ownerDocument : (node as Window).document) || window.document)
    .documentElement;
const css = (element: Element) => getWindow(element).getComputedStyle(element);
const isLastTraversableNode = (node: unknown) => /^(html|body|#document)$/.test(getNodeName(node));
const isTableElement = (element: Element) => /^(table|td|th)$/.test(getNodeName(element));

function isOverflowElement(element: Element) {
  const { overflow, overflowX, overflowY, display } = css(element);
  return (
    /auto|scroll|overlay|hidden|clip/.test(overflow + overflowY + overflowX) &&
    display !== "inline" &&
    display !== "contents"
  );
}

function isTopLayer(element: Element) {
  for (const selector of [":popover-open", ":modal"]) {
    try {
      if (element.matches(selector)) return true;
    } catch {
      // An engine without the pseudo-class.
    }
  }
  return false;
}

let webKit: boolean | undefined;
function isWebKit() {
  if (webKit === undefined) {
    webKit = typeof CSS !== "undefined" && !!CSS.supports?.("-webkit-backdrop-filter", "none");
  }
  return webKit;
}

const notNone = (value?: string | null) => !!value && value !== "none";
function isContainingBlock(elementOrCss: Element | CSSStyleDeclaration) {
  const style = isElement(elementOrCss) ? css(elementOrCss) : elementOrCss;
  return (
    notNone(style.transform) ||
    notNone(style.translate) ||
    notNone(style.scale) ||
    notNone(style.rotate) ||
    notNone(style.perspective) ||
    (!isWebKit() && (notNone(style.backdropFilter) || notNone(style.filter))) ||
    /transform|translate|scale|rotate|perspective|filter/.test(style.willChange || "") ||
    /paint|layout|strict|content/.test(style.contain || "")
  );
}

function getParentNode(node: Node): Node {
  if (getNodeName(node) === "html") return node;
  const result =
    (node as Element).assignedSlot ||
    node.parentNode ||
    (isShadowRoot(node) && node.host) ||
    getDocumentElement(node);
  return isShadowRoot(result) ? result.host : result;
}

function getContainingBlock(element: Element): HTMLElement | null {
  let node = getParentNode(element);
  while (isHTMLElement(node) && !isLastTraversableNode(node)) {
    if (isContainingBlock(node)) return node;
    if (isTopLayer(node)) return null;
    node = getParentNode(node);
  }
  return null;
}

function getNodeScroll(element: OffsetParent) {
  return isElement(element)
    ? { scrollLeft: element.scrollLeft, scrollTop: element.scrollTop }
    : { scrollLeft: element.scrollX, scrollTop: element.scrollY };
}

function getNearestOverflowAncestor(node: Node): HTMLElement {
  const parent = getParentNode(node);
  if (isLastTraversableNode(parent)) {
    return ((node.ownerDocument || node) as Document).body;
  }
  if (isHTMLElement(parent) && isOverflowElement(parent)) return parent;
  return getNearestOverflowAncestor(parent);
}

type OverflowAncestor = Element | Window | VisualViewport;
export function getOverflowAncestors(
  node: Node,
  list: OverflowAncestor[] = [],
): OverflowAncestor[] {
  const scrollable = getNearestOverflowAncestor(node);
  const isBody = scrollable === node.ownerDocument?.body;
  const win = getWindow(scrollable);
  if (isBody) {
    return list.concat(
      win,
      win.visualViewport ? [win.visualViewport] : [],
      isOverflowElement(scrollable) ? [scrollable] : [],
    );
  }
  return list.concat(scrollable, getOverflowAncestors(scrollable, []));
}

function getCssDimensions(element: Element) {
  const style = css(element);
  let width = Number.parseFloat(style.width) || 0;
  let height = Number.parseFloat(style.height) || 0;
  const hasOffset = isHTMLElement(element);
  const offsetWidth = hasOffset ? element.offsetWidth : width;
  const offsetHeight = hasOffset ? element.offsetHeight : height;
  const fallback = Math.round(width) !== offsetWidth || Math.round(height) !== offsetHeight;
  if (fallback) {
    width = offsetWidth;
    height = offsetHeight;
  }
  return { width, height, $: fallback };
}

function getScale(element: Element): Coords {
  if (!isHTMLElement(element)) return { x: 1, y: 1 };
  const rect = element.getBoundingClientRect();
  const { width, height, $ } = getCssDimensions(element);
  let x = ($ ? Math.round(rect.width) : rect.width) / width;
  let y = ($ ? Math.round(rect.height) : rect.height) / height;
  if (!x || !Number.isFinite(x)) x = 1;
  if (!y || !Number.isFinite(y)) y = 1;
  return { x, y };
}

function getVisualOffsets(element: Element): Coords {
  const win = getWindow(element);
  if (!isWebKit() || !win.visualViewport) return { x: 0, y: 0 };
  return { x: win.visualViewport.offsetLeft, y: win.visualViewport.offsetTop };
}

function getBoundingClientRect(
  element: Element,
  includeScale = false,
  isFixedStrategy = false,
  offsetParent?: OffsetParent,
): ClientRect {
  const clientRect = element.getBoundingClientRect();
  let scale: Coords = { x: 1, y: 1 };
  if (includeScale) {
    if (offsetParent) {
      if (isElement(offsetParent)) scale = getScale(offsetParent);
    } else {
      scale = getScale(element);
    }
  }
  const visualOffsets =
    !!offsetParent && isFixedStrategy && offsetParent === getWindow(element)
      ? getVisualOffsets(element)
      : { x: 0, y: 0 };
  return rectToClientRect({
    x: (clientRect.left + visualOffsets.x) / scale.x,
    y: (clientRect.top + visualOffsets.y) / scale.y,
    width: clientRect.width / scale.x,
    height: clientRect.height / scale.y,
  });
}

function getWindowScrollBarX(element: Element, rect?: DOMRect | ClientRect) {
  const leftScroll = getNodeScroll(element).scrollLeft;
  if (!rect) return getBoundingClientRect(getDocumentElement(element)).left + leftScroll;
  return rect.left + leftScroll;
}

function getHTMLOffset(
  documentElement: HTMLElement,
  scroll: { scrollLeft: number; scrollTop: number },
) {
  const htmlRect = documentElement.getBoundingClientRect();
  return {
    x: htmlRect.left + scroll.scrollLeft - getWindowScrollBarX(documentElement, htmlRect),
    y: htmlRect.top + scroll.scrollTop,
  };
}

function convertToViewportRect(
  floating: Element,
  rect: Rect,
  offsetParent: OffsetParent,
  strategy: Strategy,
): Rect {
  const isFixed = strategy === "fixed";
  const documentElement = getDocumentElement(offsetParent);
  if (offsetParent === documentElement || (isTopLayer(floating) && isFixed)) return rect;
  let scroll = { scrollLeft: 0, scrollTop: 0 };
  let scale: Coords = { x: 1, y: 1 };
  const offsets = { x: 0, y: 0 };
  const isOffsetParentAnElement = isHTMLElement(offsetParent);
  if (isOffsetParentAnElement || !isFixed) {
    if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
      scroll = getNodeScroll(offsetParent);
    }
    if (isOffsetParentAnElement) {
      const offsetRect = getBoundingClientRect(offsetParent);
      scale = getScale(offsetParent);
      offsets.x = offsetRect.x + offsetParent.clientLeft;
      offsets.y = offsetRect.y + offsetParent.clientTop;
    }
  }
  const htmlOffset =
    documentElement && !isOffsetParentAnElement && !isFixed
      ? getHTMLOffset(documentElement, scroll)
      : { x: 0, y: 0 };
  return {
    width: rect.width * scale.x,
    height: rect.height * scale.y,
    x: rect.x * scale.x - scroll.scrollLeft * scale.x + offsets.x + htmlOffset.x,
    y: rect.y * scale.y - scroll.scrollTop * scale.y + offsets.y + htmlOffset.y,
  };
}

function getDocumentRect(html: HTMLElement): Rect {
  const scroll = getNodeScroll(html);
  const body = html.ownerDocument.body;
  const width = Math.max(html.scrollWidth, html.clientWidth, body.scrollWidth, body.clientWidth);
  const height = Math.max(
    html.scrollHeight,
    html.clientHeight,
    body.scrollHeight,
    body.clientHeight,
  );
  let x = -scroll.scrollLeft + getWindowScrollBarX(html);
  if (css(body).direction === "rtl") x += Math.max(html.clientWidth, body.clientWidth) - width;
  return { width, height, x, y: -scroll.scrollTop };
}

const SCROLLBAR_MAX = 25;
function getViewportRect(element: Element, strategy: Strategy): Rect {
  const win = getWindow(element);
  const html = getDocumentElement(element);
  const visualViewport = win.visualViewport;
  let width = html.clientWidth;
  let height = html.clientHeight;
  let x = 0;
  let y = 0;
  if (visualViewport) {
    width = visualViewport.width;
    height = visualViewport.height;
    if (!isWebKit() || strategy === "fixed") {
      x = visualViewport.offsetLeft;
      y = visualViewport.offsetTop;
    }
  }
  if (getWindowScrollBarX(html) <= 0) {
    const doc = html.ownerDocument;
    const body = doc.body;
    const bodyStyle = css(body);
    const bodyMarginInline =
      doc.compatMode === "CSS1Compat"
        ? Number.parseFloat(bodyStyle.marginLeft) + Number.parseFloat(bodyStyle.marginRight) || 0
        : 0;
    const reserved = Math.abs(html.clientWidth - body.clientWidth - bodyMarginInline);
    const gutter = css(html).scrollbarGutter === "stable both-edges" ? reserved / 2 : reserved;
    if (gutter <= SCROLLBAR_MAX) width -= gutter;
  }
  return { width, height, x, y };
}

function getInnerBoundingClientRect(element: Element, strategy: Strategy): Rect {
  const clientRect = getBoundingClientRect(element, true, strategy === "fixed");
  const top = clientRect.top + element.clientTop;
  const left = clientRect.left + element.clientLeft;
  const scale = getScale(element);
  return {
    width: element.clientWidth * scale.x,
    height: element.clientHeight * scale.y,
    x: left * scale.x,
    y: top * scale.y,
  };
}

function getClippingElementAncestors(element: Element): Element[] {
  let result = getOverflowAncestors(element).filter(
    (el): el is Element => isElement(el) && getNodeName(el) !== "body",
  );
  let lastKept: CSSStyleDeclaration | null = null;
  const elementIsFixed = css(element).position === "fixed";
  let node: Node = elementIsFixed ? getParentNode(element) : element;
  while (isElement(node) && !isLastTraversableNode(node)) {
    const style = css(node);
    const containing = isContainingBlock(node);
    const lastPosition = lastKept ? lastKept.position : elementIsFixed ? "fixed" : "";
    const drop =
      !containing &&
      (lastPosition === "fixed" || (lastPosition === "absolute" && style.position === "static"));
    if (drop) {
      const current = node;
      result = result.filter((ancestor) => ancestor !== current);
    } else {
      lastKept = style;
    }
    node = getParentNode(node);
  }
  return result;
}

function getClippingRect(element: Element, strategy: Strategy): Rect {
  const ancestors: (Element | "viewport")[] = [
    ...(isTopLayer(element) ? [] : getClippingElementAncestors(element)),
    "viewport",
  ];
  const rectOf = (ancestor: Element | "viewport") =>
    rectToClientRect(
      ancestor === "viewport"
        ? getViewportRect(element, strategy)
        : getInnerBoundingClientRect(ancestor, strategy),
    );
  const first = rectOf(ancestors[0]);
  let { top, right, bottom, left } = first;
  for (let i = 1; i < ancestors.length; i++) {
    const rect = rectOf(ancestors[i]);
    top = Math.max(rect.top, top);
    right = Math.min(rect.right, right);
    bottom = Math.min(rect.bottom, bottom);
    left = Math.max(rect.left, left);
  }
  return { width: right - left, height: bottom - top, x: left, y: top };
}

function getDimensions(element: Element): Dimensions {
  const { width, height } = getCssDimensions(element);
  return { width, height };
}

function getRectRelativeToOffsetParent(
  element: Element,
  offsetParent: OffsetParent,
  strategy: Strategy,
): Rect {
  const isOffsetParentAnElement = isHTMLElement(offsetParent);
  const documentElement = getDocumentElement(offsetParent);
  const isFixed = strategy === "fixed";
  const rect = getBoundingClientRect(element, true, isFixed, offsetParent);
  let scroll = { scrollLeft: 0, scrollTop: 0 };
  const offsets = { x: 0, y: 0 };
  if (isOffsetParentAnElement || !isFixed) {
    if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
      scroll = getNodeScroll(offsetParent);
    }
    if (isOffsetParentAnElement) {
      const offsetRect = getBoundingClientRect(offsetParent, true, isFixed, offsetParent);
      offsets.x = offsetRect.x + offsetParent.clientLeft;
      offsets.y = offsetRect.y + offsetParent.clientTop;
    }
  }
  if (!isOffsetParentAnElement && documentElement) {
    offsets.x = getWindowScrollBarX(documentElement);
  }
  const htmlOffset =
    documentElement && !isOffsetParentAnElement && !isFixed
      ? getHTMLOffset(documentElement, scroll)
      : { x: 0, y: 0 };
  return {
    x: rect.left + scroll.scrollLeft - offsets.x - htmlOffset.x,
    y: rect.top + scroll.scrollTop - offsets.y - htmlOffset.y,
    width: rect.width,
    height: rect.height,
  };
}

const isStatic = (element: Element) => css(element).position === "static";

function getTrueOffsetParent(element: Element): Element | null {
  if (!isHTMLElement(element) || css(element).position === "fixed") return null;
  let raw = element.offsetParent;
  if (getDocumentElement(element) === raw) raw = raw.ownerDocument.body;
  return raw;
}

function getOffsetParent(element: Element): OffsetParent {
  const win = getWindow(element);
  if (isTopLayer(element)) return win;
  if (!isHTMLElement(element)) {
    let parent: Node | null = getParentNode(element);
    while (parent && !isLastTraversableNode(parent)) {
      if (isElement(parent) && !isStatic(parent)) return parent;
      parent = getParentNode(parent);
    }
    return win;
  }
  let offsetParent = getTrueOffsetParent(element);
  while (offsetParent && isTableElement(offsetParent) && isStatic(offsetParent)) {
    offsetParent = getTrueOffsetParent(offsetParent);
  }
  if (
    offsetParent &&
    isLastTraversableNode(offsetParent) &&
    isStatic(offsetParent) &&
    !isContainingBlock(offsetParent)
  ) {
    return win;
  }
  return offsetParent || getContainingBlock(element) || win;
}

function getElementRects(
  reference: Element,
  floating: HTMLElement,
  strategy: Strategy,
): ElementRects {
  const dimensions = getDimensions(floating);
  return {
    reference: getRectRelativeToOffsetParent(reference, getOffsetParent(floating), strategy),
    floating: { x: 0, y: 0, width: dimensions.width, height: dimensions.height },
  };
}

const isRTL = (element: Element) => css(element).direction === "rtl";

// ---- overflow and the pipeline --------------------------------------------

export interface DetectOverflowOptions {
  padding?: Padding;
}

/** How far the panel runs past the viewport and its clipping ancestors on each side (positive = over). */
export function detectOverflow(
  state: MiddlewareState,
  options: DetectOverflowOptions = {},
): SideObject {
  const { x, y, rects, elements, strategy } = state;
  const padding = getPaddingObject(options.padding ?? 0);
  const clipping = rectToClientRect(getClippingRect(elements.floating, strategy));
  const offsetParent = getOffsetParent(elements.floating);
  const scale = (isElement(offsetParent) && getScale(offsetParent)) || { x: 1, y: 1 };
  const rect = rectToClientRect(
    convertToViewportRect(
      elements.floating,
      { x, y, width: rects.floating.width, height: rects.floating.height },
      offsetParent,
      strategy,
    ),
  );
  return {
    top: (clipping.top - rect.top + padding.top) / scale.y,
    bottom: (rect.bottom - clipping.bottom + padding.bottom) / scale.y,
    left: (clipping.left - rect.left + padding.left) / scale.x,
    right: (rect.right - clipping.right + padding.right) / scale.x,
  };
}

const MAX_RESETS = 50;

/** Where the floating element goes: runs the middleware in order, restarting on a reset. */
export function computePosition(
  reference: Element,
  floating: HTMLElement,
  config: {
    placement?: Placement;
    strategy?: Strategy;
    middleware?: (Middleware | null | false | undefined)[];
  } = {},
): ComputePositionReturn {
  const { placement = "bottom", strategy = "absolute", middleware = [] } = config;
  const rtl = isRTL(floating);
  let rects = getElementRects(reference, floating, strategy);
  let { x, y } = computeCoordsFromPlacement(rects, placement, rtl);
  let statefulPlacement = placement;
  let resets = 0;
  const middlewareData: MiddlewareData = {};

  for (let i = 0; i < middleware.length; i++) {
    const current = middleware[i];
    if (!current) continue;
    const {
      x: nextX,
      y: nextY,
      data,
      reset,
    } = current.fn({
      x,
      y,
      initialPlacement: placement,
      placement: statefulPlacement,
      strategy,
      middlewareData,
      rects,
      elements: { reference, floating },
    });
    x = nextX ?? x;
    y = nextY ?? y;
    middlewareData[current.name] = { ...middlewareData[current.name], ...data };
    if (reset && resets < MAX_RESETS) {
      resets++;
      if (typeof reset === "object") {
        if (reset.placement) statefulPlacement = reset.placement;
        if (reset.rects) {
          rects =
            reset.rects === true ? getElementRects(reference, floating, strategy) : reset.rects;
        }
        ({ x, y } = computeCoordsFromPlacement(rects, statefulPlacement, rtl));
      }
      i = -1;
    }
  }
  return { x, y, placement: statefulPlacement, strategy, middlewareData };
}

// ---- middleware --------------------------------------------------------------

export type OffsetOptions =
  | number
  | { mainAxis?: number; crossAxis?: number; alignmentAxis?: number | null };

/** Moves the panel away from (main axis) or along (cross axis) its trigger. */
export const offset = (options: OffsetOptions = 0): Middleware => ({
  name: "offset",
  options,
  fn(state) {
    const { x, y, placement, elements } = state;
    const rtl = isRTL(elements.floating);
    const side = getSide(placement);
    const alignment = getAlignment(placement);
    const isVertical = getSideAxis(placement) === "y";
    const mainAxisMulti = side === "left" || side === "top" ? -1 : 1;
    const crossAxisMulti = rtl && isVertical ? -1 : 1;
    let { mainAxis, crossAxis, alignmentAxis } =
      typeof options === "number"
        ? { mainAxis: options, crossAxis: 0, alignmentAxis: null }
        : {
            mainAxis: options.mainAxis || 0,
            crossAxis: options.crossAxis || 0,
            alignmentAxis: options.alignmentAxis,
          };
    if (alignment && typeof alignmentAxis === "number") {
      crossAxis = alignment === "end" ? alignmentAxis * -1 : alignmentAxis;
    }
    const diff = isVertical
      ? { x: crossAxis * crossAxisMulti, y: mainAxis * mainAxisMulti }
      : { x: mainAxis * mainAxisMulti, y: crossAxis * crossAxisMulti };
    return { x: x + diff.x, y: y + diff.y, data: { ...diff, placement } };
  },
});

export interface FlipOptions extends DetectOverflowOptions {
  mainAxis?: boolean;
  crossAxis?: boolean | "alignment";
  fallbackPlacements?: Placement[];
  fallbackStrategy?: "bestFit" | "initialPlacement";
  fallbackAxisSideDirection?: "none" | Alignment;
  flipAlignment?: boolean;
}

/** Moves the panel to the other side of its trigger when it does not fit. */
export const flip = (options: FlipOptions = {}): Middleware => ({
  name: "flip",
  options,
  fn(state) {
    const { placement, middlewareData, rects, initialPlacement, elements } = state;
    const {
      mainAxis: checkMainAxis = true,
      crossAxis: checkCrossAxis = true,
      fallbackPlacements: specified,
      fallbackStrategy = "bestFit",
      fallbackAxisSideDirection = "none",
      flipAlignment = true,
      ...overflowOptions
    } = options;
    const side = getSide(placement);
    const initialSideAxis = getSideAxis(initialPlacement);
    const isBasePlacement = getSide(initialPlacement) === initialPlacement;
    const rtl = isRTL(elements.floating);
    const fallbacks =
      specified ||
      (isBasePlacement || !flipAlignment
        ? [getOppositePlacement(initialPlacement)]
        : getExpandedPlacements(initialPlacement));
    const hasFallbackAxisSideDirection = fallbackAxisSideDirection !== "none";
    if (!specified && hasFallbackAxisSideDirection) {
      fallbacks.push(
        ...getOppositeAxisPlacements(
          initialPlacement,
          flipAlignment,
          fallbackAxisSideDirection,
          rtl,
        ),
      );
    }
    const placements = [initialPlacement, ...fallbacks];
    const overflow = detectOverflow(state, overflowOptions);
    const overflows: number[] = [];
    let overflowsData: { placement: Placement; overflows: number[] }[] =
      middlewareData.flip?.overflows || [];
    if (checkMainAxis) overflows.push(overflow[side]);
    if (checkCrossAxis) {
      const sides = getAlignmentSides(placement, rects, rtl);
      overflows.push(overflow[sides[0]], overflow[sides[1]]);
    }
    overflowsData = [...overflowsData, { placement, overflows }];

    if (!overflows.every((value) => value <= 0)) {
      const nextIndex = (middlewareData.flip?.index || 0) + 1;
      const nextPlacement = placements[nextIndex];
      if (nextPlacement) {
        const ignoreCrossAxisOverflow =
          checkCrossAxis === "alignment" ? initialSideAxis !== getSideAxis(nextPlacement) : false;
        if (
          !ignoreCrossAxisOverflow ||
          overflowsData.every((d) =>
            getSideAxis(d.placement) === initialSideAxis ? d.overflows[0] > 0 : true,
          )
        ) {
          return {
            data: { index: nextIndex, overflows: overflowsData },
            reset: { placement: nextPlacement },
          };
        }
      }

      let resetPlacement = overflowsData
        .filter((d) => d.overflows[0] <= 0)
        .sort((a, b) => a.overflows[1] - b.overflows[1])[0]?.placement;

      if (!resetPlacement) {
        if (fallbackStrategy === "bestFit") {
          const best = overflowsData
            .filter((d) => {
              if (!hasFallbackAxisSideDirection) return true;
              const axis = getSideAxis(d.placement);
              return axis === initialSideAxis || axis === "y";
            })
            .map(
              (d) =>
                [
                  d.placement,
                  d.overflows.filter((value) => value > 0).reduce((sum, value) => sum + value, 0),
                ] as const,
            )
            .sort((a, b) => a[1] - b[1])[0]?.[0];
          if (best) resetPlacement = best;
        } else {
          resetPlacement = initialPlacement;
        }
      }
      if (placement !== resetPlacement) return { reset: { placement: resetPlacement } };
    }
    return {};
  },
});

export interface ShiftOptions extends DetectOverflowOptions {
  mainAxis?: boolean;
  crossAxis?: boolean;
}

/** Slides the panel along its trigger to keep it in view. */
export const shift = (options: ShiftOptions = {}): Middleware => ({
  name: "shift",
  options,
  fn(state) {
    const { x, y, placement } = state;
    const {
      mainAxis: checkMainAxis = true,
      crossAxis: checkCrossAxis = false,
      ...overflowOptions
    } = options;
    const overflow = detectOverflow(state, overflowOptions);
    const crossAxis = getSideAxis(placement);
    const mainAxis = getOppositeAxis(crossAxis);
    const coords: Coords = { x, y };
    const clampCoord = (axis: Axis, coord: number) =>
      clamp(
        coord + overflow[axis === "y" ? "top" : "left"],
        coord,
        coord - overflow[axis === "y" ? "bottom" : "right"],
      );
    if (checkMainAxis) coords[mainAxis] = clampCoord(mainAxis, coords[mainAxis]);
    if (checkCrossAxis) coords[crossAxis] = clampCoord(crossAxis, coords[crossAxis]);
    return {
      ...coords,
      data: {
        x: coords.x - x,
        y: coords.y - y,
        enabled: { [mainAxis]: checkMainAxis, [crossAxis]: checkCrossAxis },
      },
    };
  },
});

export interface SizeOptions extends DetectOverflowOptions {
  apply?: (state: MiddlewareState & { availableWidth: number; availableHeight: number }) => void;
}

/** Tells the panel how much room it has, so it can cap its own width and height. */
export const size = (options: SizeOptions = {}): Middleware => ({
  name: "size",
  options,
  fn(state) {
    const { placement, rects, elements } = state;
    const { apply = () => {}, ...overflowOptions } = options;
    const overflow = detectOverflow(state, overflowOptions);
    const side = getSide(placement);
    const alignment = getAlignment(placement);
    const isYAxis = getSideAxis(placement) === "y";
    const { width, height } = rects.floating;
    let heightSide: Side;
    let widthSide: Side;
    if (side === "top" || side === "bottom") {
      heightSide = side;
      widthSide = alignment === (isRTL(elements.floating) ? "start" : "end") ? "left" : "right";
    } else {
      widthSide = side;
      heightSide = alignment === "end" ? "top" : "bottom";
    }
    const maximumClippingHeight = height - overflow.top - overflow.bottom;
    const maximumClippingWidth = width - overflow.left - overflow.right;
    const shiftData = state.middlewareData.shift;
    let availableHeight = Math.min(height - overflow[heightSide], maximumClippingHeight);
    let availableWidth = Math.min(width - overflow[widthSide], maximumClippingWidth);
    if (shiftData?.enabled.x) availableWidth = maximumClippingWidth;
    if (shiftData?.enabled.y) availableHeight = maximumClippingHeight;
    if (!shiftData && !alignment) {
      if (isYAxis) availableWidth = width - 2 * Math.max(overflow.left, overflow.right);
      else availableHeight = height - 2 * Math.max(overflow.top, overflow.bottom);
    }
    apply({ ...state, availableWidth, availableHeight });
    const next = getDimensions(elements.floating);
    if (width !== next.width || height !== next.height) return { reset: { rects: true } };
    return {};
  },
});

// ---- autoUpdate ----------------------------------------------------------------

const rectsAreEqual = (a: DOMRect, b: DOMRect) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

/** Runs `onMove` when the element moves without a scroll or resize (a layout shift). */
function observeMove(element: Element, onMove: () => void, ancestorResize: boolean) {
  let io: IntersectionObserver | null = null;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const root = getDocumentElement(element);

  function cleanup() {
    clearTimeout(timeout);
    io?.disconnect();
    io = null;
  }

  function refresh(skip = false, threshold = 1) {
    cleanup();
    const rect = element.getBoundingClientRect();
    const { left, top, width, height } = rect;
    if (!skip) onMove();
    if (!width || !height) return;
    const rootMargin = `${-Math.floor(top)}px ${-Math.floor(root.clientWidth - (left + width))}px ${-Math.floor(
      root.clientHeight - (top + height),
    )}px ${-Math.floor(left)}px`;
    const options = { rootMargin, threshold: Math.max(0, Math.min(1, threshold)) || 1 };
    let first = true;
    const handle = (entries: IntersectionObserverEntry[]) => {
      const ratio = entries[0].intersectionRatio;
      if (!rectsAreEqual(rect, element.getBoundingClientRect())) return refresh();
      if (ratio !== threshold) {
        if (!first) return refresh();
        if (!ratio) {
          timeout = setTimeout(() => refresh(false, 1e-7), 1000);
        } else {
          refresh(false, ratio);
        }
      }
      first = false;
    };
    try {
      io = new IntersectionObserver(handle, { ...options, root: root.ownerDocument });
    } catch {
      io = new IntersectionObserver(handle, options);
    }
    io.observe(element);
  }

  const win = getWindow(element);
  const onResize = () => refresh(ancestorResize);
  win.addEventListener("resize", onResize);
  refresh(true);
  return () => {
    win.removeEventListener("resize", onResize);
    cleanup();
  };
}

/**
 * Keeps the panel placed while it is open: on scroll and resize of every
 * scrolling ancestor, when either element changes size, and when the trigger
 * moves in a layout shift. Returns the cleanup.
 */
export function autoUpdate(reference: Element, floating: HTMLElement, update: () => void) {
  const ancestors = [...getOverflowAncestors(reference), ...getOverflowAncestors(floating)];
  for (const ancestor of ancestors) {
    ancestor.addEventListener("scroll", update, { passive: true });
    ancestor.addEventListener("resize", update);
  }
  const cleanupMove =
    typeof IntersectionObserver === "function" ? observeMove(reference, update, true) : null;

  let reobserveFrame = -1;
  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(([entry]) => {
      if (entry && entry.target === reference && resizeObserver) {
        // The `size` middleware resizes the panel: watching it while the
        // trigger resizes would loop.
        resizeObserver.unobserve(floating);
        cancelAnimationFrame(reobserveFrame);
        reobserveFrame = requestAnimationFrame(() => resizeObserver?.observe(floating));
      }
      update();
    });
    resizeObserver.observe(reference);
    resizeObserver.observe(floating);
  }

  update();
  return () => {
    for (const ancestor of ancestors) {
      ancestor.removeEventListener("scroll", update);
      ancestor.removeEventListener("resize", update);
    }
    cleanupMove?.();
    resizeObserver?.disconnect();
    resizeObserver = null;
    cancelAnimationFrame(reobserveFrame);
  };
}
