import type { FlexElementProps } from "../interfaces.js";
import classNames from "../utils/cx.js";
import styles from "./FillScreen.module.scss";
import { Flex } from "./Flex.js";

export interface FillScreenProps extends FlexElementProps {
  /**
   * Each direct child scrolls on its own (`"panes"`, the default), or the
   * children manage their own scrolling (`"none"`), as a chat list with a
   * pinned composer does.
   */
  scroll?: "panes" | "none";
}

/**
 * A page that fills its pane and never scrolls as a whole: an inbox with the
 * conversation list beside the thread, a list beside a detail, an editor's
 * sidebar beside its canvas. Each child is a pane with its own scroll, so the
 * list keeps its place while the thread scrolls, and a composer at the foot of
 * a pane stays put. Inside blocks' `AppShell` the main area takes the screen's
 * height on every width, phones included. Row by default; `direction="column"`
 * stacks the panes.
 */
const FillScreen = ({
  scroll = "panes",
  direction = "row",
  className,
  children,
  ...rest
}: FillScreenProps) => (
  <Flex
    direction={direction}
    fill
    flex={1}
    minHeight={0}
    data-fill-screen=""
    className={classNames(styles.fill, scroll === "panes" && styles.panes, className)}
    {...rest}
  >
    {children}
  </Flex>
);

FillScreen.displayName = "FillScreen";

export { FillScreen };
