"use client";

import type React from "react";
import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { Column } from "../../components/Column.js";
import { Drawer } from "../../components/Drawer.js";
import { FillScreen } from "../../components/FillScreen.js";
import { Row } from "../../components/Row.js";
import { type BreakpointKey, useLayout } from "../../contexts/LayoutProvider.js";
import classNames from "../../utils/cx.js";
import styles from "./Chat.module.scss";
import { ChatMessageList, type ChatMessageListProps } from "./ChatMessageList.js";

interface ChatScreenContextValue {
  /** Whether the side panel shows: beside the chat, or as a sheet on a phone. */
  asideOpen: boolean;
  setAsideOpen: (open: boolean) => void;
  /** The side panel is a bottom sheet here, not a column. */
  compact: boolean;
}

const ChatScreenContext = createContext<ChatScreenContextValue>({
  asideOpen: false,
  setAsideOpen: () => {},
  compact: false,
});

/**
 * The open state of the `ChatScreen` around it, for a button in its `header`
 * or anywhere in the chat that shows the side panel.
 */
const useChatScreen = () => useContext(ChatScreenContext);

export interface ChatScreenProps extends Omit<React.ComponentProps<typeof Column>, "children"> {
  /** The messages: `ChatMessage`s, a `TypingIndicator`, day labels. */
  children?: ReactNode;
  /** The input at the foot, usually a `ChatComposer`. It never scrolls away. */
  composer?: ReactNode;
  /** A row above the messages: title, model picker, the side panel's button. */
  header?: ReactNode;
  /** A quiet line under the composer, such as "Answers can be wrong". */
  footnote?: ReactNode;
  /** Shown in place of the messages: a greeting and prompts, loading, an error. */
  empty?: ReactNode;
  /** The width the messages and composer share, as a CSS length. */
  contentMaxWidth?: string;
  /** Props for the `ChatMessageList`: `stack`, `onReachStart`, `jumpLabel`… */
  listProps?: Omit<ChatMessageListProps, "children">;
  /** A side panel: a column beside the chat, a bottom sheet at or below `asideCollapseBelow`. */
  aside?: ReactNode;
  /** The side panel's title, and the sheet's heading on a phone. */
  asideTitle?: ReactNode;
  /** The side panel's width beside the chat. */
  asideWidth?: React.ComponentProps<typeof Column>["width"];
  /** At or below this breakpoint the side panel becomes a bottom sheet. */
  asideCollapseBelow?: BreakpointKey;
  /** Whether the side panel shows. Uncontrolled: open beside, closed as a sheet; `useChatScreen().setAsideOpen` toggles it. */
  asideOpen?: boolean;
  onAsideOpenChange?: (open: boolean) => void;
  /** The sheet's close button name. */
  asideCloseLabel?: string;
}

/**
 * A whole chat: the messages scroll, the composer stays at the foot, and the
 * screen opens at the newest message. It fills its parent's height, so put it
 * in a pane with one (blocks' `AppShell` main does that for it, phones
 * included). The messages and the composer share a centred reading column,
 * the composer clears the home indicator, and a side panel turns into a
 * bottom sheet on a phone.
 */
const ChatScreen = ({
  children,
  composer,
  header,
  footnote,
  empty,
  contentMaxWidth = "48rem",
  listProps,
  aside,
  asideTitle,
  asideWidth = "20rem",
  asideCollapseBelow = "m",
  asideOpen: asideOpenProp,
  onAsideOpenChange,
  asideCloseLabel,
  className,
  style,
  ...flex
}: ChatScreenProps) => {
  const { maxWidth } = useLayout();
  const compact = maxWidth(asideCollapseBelow);
  // Uncontrolled: open beside the chat, closed as a sheet. A person who
  // closed it on a wide screen keeps it closed until they open it again.
  const [wideOpen, setWideOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const asideOpen = asideOpenProp ?? (compact ? sheetOpen : wideOpen);

  const context = useMemo<ChatScreenContextValue>(
    () => ({
      asideOpen: !!aside && asideOpen,
      setAsideOpen: (open) => {
        if (asideOpenProp === undefined) (compact ? setSheetOpen : setWideOpen)(open);
        onAsideOpenChange?.(open);
      },
      compact,
    }),
    [aside, asideOpen, asideOpenProp, compact, onAsideOpenChange],
  );

  const column = { "--chat-content-max": contentMaxWidth } as React.CSSProperties;

  return (
    <ChatScreenContext.Provider value={context}>
      <FillScreen
        scroll="none"
        className={classNames(styles.screen, className)}
        style={{ ...column, ...style }}
        {...flex}
      >
        <Column flex={1} minWidth={0} minHeight={0}>
          {header && (
            <Row fillWidth paddingX="16" paddingY="12" vertical="center" gap="8">
              {header}
            </Row>
          )}
          {empty ? (
            <Column flex={1} minHeight={0} overflowY="auto" paddingX="16" horizontal="center">
              <Column fillWidth flex={1} center className={styles.screenColumn}>
                {empty}
              </Column>
            </Column>
          ) : (
            <ChatMessageList contentMaxWidth={contentMaxWidth} {...listProps}>
              {children}
            </ChatMessageList>
          )}
          {(composer || footnote) && (
            <Column fillWidth paddingX="16" horizontal="center" className={styles.screenFoot}>
              <Column fillWidth gap="8" horizontal="center" className={styles.screenColumn}>
                {composer}
                {footnote && (
                  <Row
                    fillWidth
                    horizontal="center"
                    textVariant="body-default-xs"
                    onBackground="neutral-weak"
                  >
                    {footnote}
                  </Row>
                )}
              </Column>
            </Column>
          )}
        </Column>
        {aside && !compact && asideOpen && (
          <Column
            as="aside"
            width={asideWidth}
            minHeight={0}
            overflowY="auto"
            borderLeft
            aria-label={typeof asideTitle === "string" ? asideTitle : undefined}
          >
            {aside}
          </Column>
        )}
      </FillScreen>
      {aside && compact && (
        <Drawer
          side="bottom"
          size="l"
          open={asideOpen}
          onClose={() => context.setAsideOpen(false)}
          title={asideTitle}
          aria-label={asideTitle ? undefined : "Details"}
          closeLabel={asideCloseLabel}
        >
          {aside}
        </Drawer>
      )}
    </ChatScreenContext.Provider>
  );
};

ChatScreen.displayName = "ChatScreen";

export { ChatScreen, useChatScreen };
