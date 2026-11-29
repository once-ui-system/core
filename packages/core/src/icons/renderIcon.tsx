import React from "react";

/** One node of an SVG tree, as scripts/generate-icons.mjs writes it. */
export interface IconNode {
  tag: string;
  attr: Record<string, string | number | undefined>;
  child: IconNode[];
}

/**
 * What Once UI needs of an icon: a component that renders an SVG.
 *
 * Deliberately structural and vendor-neutral. Core used to type this as
 * react-icons' `IconType`, which put a specific library in the public API of
 * every consumer that registered an icon of their own — even though `Icon`
 * renders the component with no props at all and never needed more than this.
 * Any icon component satisfies it: react-icons, lucide, heroicons, or a
 * hand-written SVG.
 */
export type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

const toElements = (nodes: IconNode[]): React.ReactNode =>
  nodes.map((node, i) =>
    React.createElement(node.tag, { key: i, ...node.attr }, toElements(node.child)),
  );

const isKnock = (node: IconNode) => node.attr["data-knock"] !== undefined;

/**
 * Solid icons cut details out of their shapes (a door out of a house, the
 * splits out of a brush). The cuts are marked `data-knock`; each run of them
 * becomes a mask over everything drawn before it, so the cut shows whatever
 * sits behind the icon rather than a colour guessed for it. Parts drawn after
 * a cut paint over it as usual.
 */
const toLayers = (nodes: IconNode[], id: string): React.ReactNode[] => {
  let drawn: React.ReactNode[] = [];
  let masks = 0;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!isKnock(node)) {
      drawn.push(
        React.createElement(node.tag, { key: `p${i}`, ...node.attr }, toElements(node.child)),
      );
      continue;
    }
    const cuts: React.ReactNode[] = [];
    for (; i < nodes.length && isKnock(nodes[i]); i++) {
      const { "data-knock": _knock, ...attr } = nodes[i].attr;
      cuts.push(React.createElement(nodes[i].tag, { key: i, ...attr }, toElements(nodes[i].child)));
    }
    i--;
    const maskId = `${id}-${masks++}`;
    drawn = [
      React.createElement(
        "mask",
        {
          key: `m${maskId}`,
          id: maskId,
          maskUnits: "userSpaceOnUse",
          x: -2,
          y: -2,
          width: 28,
          height: 28,
        },
        React.createElement("rect", {
          x: -2,
          y: -2,
          width: 28,
          height: 28,
          fill: "#fff",
          stroke: "none",
        }),
        cuts,
      ),
      React.createElement("g", { key: `g${maskId}`, mask: `url(#${maskId})` }, drawn),
    ];
  }
  return drawn;
};

/**
 * Build a component from icon data, matching what react-icons rendered before
 * these were inlined: `currentColor` throughout, `1em` square so the icon
 * scales with font-size, and the icon's own attributes winning over the
 * defaults.
 */
export const createIcon = (data: IconNode): IconComponent => {
  // Line icons take their caps and joins from the theme: round by default,
  // square under `data-border="conservative"` (foundations' border tokens).
  // The `icon-stroke` class carries that; the icon's own attributes stay the
  // fallback where foundations' CSS isn't loaded (an OG image, say).
  const themed = data.attr.strokeLinecap !== undefined;
  const masked = data.child.some(isKnock);
  const Icon: IconComponent = (props) => {
    // Hooks run unconditionally; only icons with cuts use the id.
    const id = `icon-mask-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    return React.createElement(
      "svg",
      {
        stroke: "currentColor",
        fill: "currentColor",
        strokeWidth: "0",
        ...data.attr,
        height: "1em",
        width: "1em",
        xmlns: "http://www.w3.org/2000/svg",
        ...props,
        className: themed
          ? props.className
            ? `icon-stroke ${props.className}`
            : "icon-stroke"
          : props.className,
      },
      masked ? toLayers(data.child, id) : toElements(data.child),
    );
  };
  return Icon;
};
