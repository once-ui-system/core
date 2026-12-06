import classNames from "clsx";
import type React from "react";
import styles from "./SkipLink.module.scss";
import { VisuallyHidden } from "./VisuallyHidden.js";

export interface SkipLinkProps extends Omit<React.ComponentProps<"a">, "children"> {
  /** Where the link jumps: the id of the page's main content. Defaults to `#main`. */
  href?: string;
  /** The link's words. Defaults to "Skip to content"; translate it on a page in another language. */
  label?: React.ReactNode;
}

/**
 * The first stop on a keyboard user's Tab: a link that jumps past the header
 * and navigation to the page's main content. Hidden until it takes focus, then
 * drawn as a solid button over the page's top-left corner. Put it first in the
 * layout's body and give the main content the matching id
 * (`<Column as="main" id="main">`).
 */
const SkipLink = ({
  ref,
  href = "#main",
  label,
  className,
  ...rest
}: SkipLinkProps) => (
  <VisuallyHidden
    as="a"
    ref={ref}
    href={href}
    focusable
    className={classNames(styles.skipLink, className)}
    {...rest}
  >
    {label ?? "Skip to content"}
  </VisuallyHidden>
);

SkipLink.displayName = "SkipLink";

export { SkipLink };
