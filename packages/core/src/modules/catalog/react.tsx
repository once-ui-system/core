"use client";

import type { ReactNode } from "react";
import { Fragment } from "react";
import { QuietLinksContext } from "../../internal/QuietLinksContext.js";
import { isOwnPath } from "../../utils/mediaUrl.js";
import { RUNTIME_CATALOG } from "./catalog.generated.js";
import { isAllowedChild, isCatalogComponent, sanitizeProps } from "./schema.js";
import type { PropIssue } from "./types.js";
import { type CatalogView, type CatalogViewProps, catalogViews } from "./views.js";

export type { CatalogView, CatalogViewProps };
export { catalogViews };

/** An issue with what an agent sent, reported once per render of the element. */
export interface CatalogIssue extends PropIssue {
  /** The component type the issue belongs to. */
  type: string;
  /** The element's id or key in the agent's payload, when it has one. */
  id?: string;
}

export interface CatalogElementProps {
  type: string;
  /** The props as the agent sent them (after its protocol resolved bindings). */
  props: unknown;
  children?: ReactNode;
  id?: string;
  emit?: CatalogViewProps["emit"];
  bound?: CatalogViewProps["bound"];
  setValue?: CatalogViewProps["setValue"];
  onIssue?: (issue: CatalogIssue) => void;
  /** Which image and video URLs may load. Default: a path on the app's own site, without a query. */
  allowImage?: (src: string) => boolean;
}

/**
 * The checked props without the media they may not load. Every image, avatar
 * and video in the catalog is named `src`, at the top level or in a list item;
 * links are `href` and load nothing until someone presses them.
 */
function withAllowedMedia(
  value: unknown,
  allowImage: (src: string) => boolean,
  path: string,
  issues: PropIssue[],
): unknown {
  if (Array.isArray(value)) {
    return value.map((item, i) => withAllowedMedia(item, allowImage, `${path}[${i}]`, issues));
  }
  if (value === null || typeof value !== "object") return value;
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    const at = path ? `${path}.${key}` : key;
    if (key === "src" && typeof item === "string" && !allowImage(item)) {
      issues.push({ path: at, message: "is not an image `allowImage` accepts" });
    } else {
      out[key] = withAllowedMedia(item, allowImage, at, issues);
    }
  }
  return out;
}

const never = () => false;
const noop = () => {};

/**
 * One element from an agent's payload, rendered as its Once UI component.
 * Unknown types and elements missing a required prop render nothing; every
 * prop is checked against the catalog first, so no function, unknown prop or
 * unsafe URL reaches the component. An image on another site loads only when
 * `allowImage` says so: a prompt injection can put a reader's data in its URL.
 * Each dropped prop is reported to `onIssue`.
 */
export function CatalogElement({
  type,
  props,
  children,
  id,
  emit = noop,
  bound = never,
  setValue,
  onIssue,
  allowImage = isOwnPath,
}: CatalogElementProps) {
  const View = Object.hasOwn(catalogViews, type) ? catalogViews[type] : undefined;
  if (!View) {
    onIssue?.({ type, id, path: type, message: "is not a component in the catalog" });
    return null;
  }
  const checked = sanitizeProps(type, props);
  const issues = [...checked.issues];
  const data = withAllowedMedia(checked.props, allowImage, "", issues) as Record<string, unknown>;
  for (const issue of issues) onIssue?.({ ...issue, type, id });
  const component = RUNTIME_CATALOG.components[type];
  // A Media whose `src` was refused has nothing left to show.
  const missing = component.props.required?.some((key) => !Object.hasOwn(data, key));
  if (!checked.ok || missing) return null;
  return (
    <QuietLinksContext.Provider value={true}>
      <View props={data} emit={emit} bound={bound} setValue={setValue}>
        {component.children === "many" ? children : undefined}
      </View>
    </QuietLinksContext.Provider>
  );
}

/** A nested tree of catalog components, the shape the examples use. */
export interface CatalogNode {
  type: string;
  props?: Record<string, unknown>;
  children?: readonly CatalogNode[];
}

export interface CatalogRendererProps {
  node: CatalogNode;
  /** Called with the event name and the path of the element that fired it. */
  onEvent?: (event: string, path: string) => void;
  onIssue?: (issue: CatalogIssue) => void;
  /** Deeper trees are cut off here (default 32). */
  maxDepth?: number;
  /** Which image and video URLs may load (default: the app's own site). */
  allowImage?: CatalogElementProps["allowImage"];
}

/**
 * Renders a plain nested tree (`{ type, props, children }`) with no protocol
 * around it: the catalog's own reference renderer, used by the tests and by
 * any transport that is not A2UI or json-render. Children that may not sit in
 * their parent are dropped and reported.
 */
export function CatalogRenderer({
  node,
  onEvent,
  onIssue,
  maxDepth = 32,
  allowImage,
}: CatalogRendererProps) {
  const renderNode = (
    current: CatalogNode,
    path: string,
    depth: number,
    parent?: string,
  ): ReactNode => {
    if (depth > maxDepth) {
      onIssue?.({
        type: current.type,
        id: path,
        path,
        message: `is deeper than ${maxDepth} levels`,
      });
      return null;
    }
    if (parent && isCatalogComponent(current.type) && !isAllowedChild(parent, current.type)) {
      onIssue?.({ type: current.type, id: path, path, message: `may not sit inside ${parent}` });
      return null;
    }
    const kids = Array.isArray(current.children) ? current.children : [];
    return (
      <CatalogElement
        type={current.type}
        props={current.props ?? {}}
        id={path}
        emit={(event) => onEvent?.(event, path)}
        bound={() => Boolean(onEvent)}
        onIssue={onIssue}
        allowImage={allowImage}
      >
        {kids.length
          ? kids.map((child, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: an agent's tree has no ids; position is its identity
              <Fragment key={index}>
                {renderNode(child, `${path}.${index}`, depth + 1, current.type)}
              </Fragment>
            ))
          : undefined}
      </CatalogElement>
    );
  };
  return <>{renderNode(node, "root", 0)}</>;
}
