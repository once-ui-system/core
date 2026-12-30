"use client";

import type React from "react";
import { type ReactNode, useCallback, useContext, useEffect, useRef } from "react";
import { useAdapters } from "../contexts/AdapterProvider.js";
import { InsideControlContext } from "../internal/InsideControlContext.js";
import { dev } from "../utils/devLogger.js";
import { sanitizeHref } from "../utils/safe-html.js";
import { DropdownTriggerContext } from "./DropdownTriggerContext.js";
import { Flex } from "./Flex.js";

type ElementTypeProps = {
  href?: string;
  onClick?: (event: React.MouseEvent<any>) => void;
  onLinkClick?: () => void;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  type?: string;
  /**
   * Set by Button and IconButton to their name. With neither `href`,
   * `onClick` nor a button `type` they are still a real
   * `<button type="button">`, so the accessibility tree (screen readers,
   * agents operating the page) sees a button and not text. Only inside a link
   * or button core drew (a clickable Card's "Read more") do they stay a plain
   * div: decoration inside the control around them, not a control nested in
   * one. In development this warns when the button lands inside some other
   * clickable element, or in a form it will not submit.
   */
  decorationOf?: string;
} & (
  | Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "type" | "onClick">
  | Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "onClick">
  | React.HTMLAttributes<HTMLDivElement>
);

const isExternalLink = (url: string) => /^https?:\/\//.test(url);

/** What can be the control around a Button rendered as decoration. */
const INTERACTIVE =
  'a[href], button, label, summary, [tabindex], [role="button"], [role="link"], [role="menuitem"], [role="option"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"]';

const ElementType = ({
  ref,
  href,
  type,
  onClick,
  onLinkClick,
  children: content,
  className,
  style,
  decorationOf,
  ...props
}: ElementTypeProps & { ref?: React.Ref<HTMLElement> }) => {
  const { Link } = useAdapters();
  const safeHref = sanitizeHref(href);
  // Any button `type` (submit, reset, button) or a `form` it belongs to
  // makes it a real <button>; 2.x and beta.1 left `type="reset"` a dead div.
  const insideControl = useContext(InsideControlContext);
  const explicitControl = Boolean(
    safeHref ||
      onClick ||
      type === "submit" ||
      type === "button" ||
      type === "reset" ||
      "form" in props,
  );
  // A Button or IconButton outside any control core drew is a button even
  // with nothing wired yet (a "Delete workspace" an app hooks up elsewhere):
  // a div there reads as plain text to assistive tech and to agents.
  // `aria-hidden` says the same as the context: it only draws another
  // control (a swatch's radio, a slider's handle), so it is no control itself.
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
  const implicitButton = Boolean(decorationOf) && !explicitControl && !insideControl && !hidden;
  const isControl = explicitControl || implicitButton;
  // An `onClick` and no `type`: a native button, so in a form it submits, and Enter in a field
  // presses the first of those. "Forgot password?" above "Sign in" once took every Enter.
  const untypedAction =
    process.env.NODE_ENV === "development" &&
    Boolean(decorationOf && onClick && !type && !safeHref);

  const decoration = useRef<HTMLElement | null>(null);
  const decorationRef = useCallback(
    (node: HTMLElement | null) => {
      decoration.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) (ref as React.RefObject<HTMLElement | null>).current = node;
    },
    [ref],
  );
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    if (!implicitButton && !untypedAction) return;
    const node = decoration.current;
    if (!node) return;
    if (untypedAction) {
      if (node.closest("form"))
        dev.warn(
          `${decorationOf} inside a <form> has an onClick and no type, so it also submits the form, and Enter in a field may press it. Pass type="button", or type="submit" if it should submit.`,
          node,
        );
      return;
    }
    if (node.parentElement?.closest(INTERACTIVE)) {
      dev.warn(
        `${decorationOf} has no onClick, href or type and sits inside another clickable element, so it renders a <button> nested in that control. Make the outer element a core Card, SmartLink or Button, wrap this Button in <InsideControl> (it then renders a plain div that decorates the outer control), or give it its own onClick or href.`,
        node,
      );
    } else if (node.closest("form")) {
      // A native <button> with no type submits its form; this one does not.
      dev.warn(
        `${decorationOf} inside a <form> renders <button type="button">: unlike a native <button>, it does not submit the form without type="submit". Pass type="submit" (or an onClick).`,
        node,
      );
    }
  }, [decorationOf, implicitButton, untypedAction]);

  // A real link or button is itself the interactive element, so a Button
  // inside it must not answer to a dropdown trigger above: it stays the
  // plain div it has always been there (see Button), instead of nesting
  // one interactive control inside another.
  const trigger = useContext(DropdownTriggerContext);
  const cleared = trigger ? (
    <DropdownTriggerContext.Provider value={null}>{content}</DropdownTriggerContext.Provider>
  ) : (
    content
  );
  const children = <InsideControlContext.Provider value>{cleared}</InsideControlContext.Provider>;

  if (safeHref) {
    // A link runs the `onClick` it is given, then `onLinkClick`. It used to
    // run `onClick` only on a button, so a Button, IconButton or SmartLink
    // with an `href` silently dropped its handler.
    const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      onLinkClick?.();
    };
    const isExternal = isExternalLink(safeHref);
    if (isExternal) {
      return (
        <a
          href={safeHref}
          target="_blank"
          // Not `noreferrer`: the other site may know where a visitor came from.
          // The page's Referrer-Policy decides how much of the address it sees.
          rel="noopener"
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={className}
          style={style}
          onClick={handleLinkClick}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        href={safeHref}
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={className}
        style={style}
        onClick={handleLinkClick}
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </Link>
    );
  }

  if (isControl) {
    return (
      <button
        ref={
          implicitButton || untypedAction
            ? (decorationRef as React.Ref<HTMLButtonElement>)
            : (ref as React.Ref<HTMLButtonElement>)
        }
        className={className}
        onClick={onClick}
        style={style}
        // never a submit by accident: a native <button> with no type submits its form
        type={
          (implicitButton
            ? "button"
            : type) as React.ButtonHTMLAttributes<HTMLButtonElement>["type"]
        }
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {children}
      </button>
    );
  }

  return (
    <Flex
      ref={decorationOf ? decorationRef : (ref as React.Ref<HTMLDivElement>)}
      className={className}
      style={style}
      {...(props as React.HTMLAttributes<HTMLDivElement>)}
    >
      {content}
    </Flex>
  );
};

ElementType.displayName = "ElementType";

export { ElementType };
