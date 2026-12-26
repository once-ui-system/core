import {
  type ComponentRef,
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { ScrollView, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { ChatMessageList, type ChatMessageListProps } from "./ChatMessageList";
import { Dialog } from "./Dialog";
import { Column, type FlexProps, Row } from "./Flex";
import { Text } from "./Text";
import { useKeyboardInset } from "./useKeyboardInset";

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
export const useChatScreen = () => useContext(ChatScreenContext);

export interface ChatScreenProps extends Omit<FlexProps, "children" | "direction" | "onLayout"> {
  /** The messages: `ChatMessage`s, a `TypingIndicator`, day labels. */
  children?: ReactNode;
  /** The input at the foot, usually a `ChatComposer`. It never scrolls away. */
  composer?: ReactNode;
  /** A row above the messages: back, title, the side panel's button. */
  header?: ReactNode;
  /** A quiet line under the composer, such as "Answers can be wrong". */
  footnote?: ReactNode;
  /** Shown in place of the messages: a greeting and prompts, loading, an error. */
  empty?: ReactNode;
  /** The width the messages and composer share, which matters on a tablet. */
  contentMaxWidth?: FlexProps["maxWidth"];
  /** Props for the `ChatMessageList`: `stack`, `onReachStart`, `jumpLabel`… */
  listProps?: Omit<ChatMessageListProps, "children">;
  /** A side panel: a column beside the chat, a bottom sheet at or below `asideCollapseBelow`. */
  aside?: ReactNode;
  /** The side panel's title, and the sheet's heading on a phone. */
  asideTitle?: ReactNode;
  /** The side panel's width beside the chat. */
  asideWidth?: FlexProps["width"];
  /** At or below this breakpoint the side panel becomes a bottom sheet. */
  asideCollapseBelow?: "xs" | "s" | "m" | "l";
  /** Whether the side panel shows. Uncontrolled: open beside, closed as a sheet; `useChatScreen().setAsideOpen` toggles it. */
  asideOpen?: boolean;
  onAsideOpenChange?: (open: boolean) => void;
}

/**
 * Core's `ChatScreen`, a whole chat: the messages scroll, the composer stays
 * at the foot and rises with the keyboard, and the screen opens at the newest
 * message. It fills its parent, clears the home indicator itself, and turns a
 * side panel into a bottom sheet on a phone. Give it `safeArea={["top"]}`
 * when no navigation header sits above it.
 */
export function ChatScreen({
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
  ...flex
}: ChatScreenProps) {
  const theme = useTheme();
  const screen = useRef<ComponentRef<typeof View>>(null);
  const { keyboard, keyboardOpen, below, onLayout } = useKeyboardInset(screen);
  const compact = theme.width <= theme.breakpoints[asideCollapseBelow];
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

  // An open keyboard covers the home indicator, and a tab bar under the chat already clears it.
  const foot = keyboardOpen
    ? theme.space("8")
    : Math.max(theme.space("16"), theme.insets.bottom - below);

  return (
    <ChatScreenContext.Provider value={context}>
      <Column flex={1} minHeight={0} {...flex}>
        {/* Measured whole; the keyboard only pads what is inside. */}
        <View ref={screen} collapsable={false} onLayout={onLayout} style={{ flex: 1 }}>
          <Row flex={1} minHeight={0} style={{ paddingBottom: keyboard }}>
            <Column flex={1} minWidth={0} minHeight={0}>
              {header && (
                <Row fillWidth paddingX="16" paddingY="12" vertical="center" gap="8">
                  {header}
                </Row>
              )}
              {empty ? (
                <ScrollView
                  style={{ flex: 1 }}
                  contentContainerStyle={{ flexGrow: 1 }}
                  keyboardShouldPersistTaps="handled"
                >
                  <Column flex={1} paddingX="16" horizontal="center">
                    <Column fillWidth flex={1} center maxWidth={contentMaxWidth}>
                      {empty}
                    </Column>
                  </Column>
                </ScrollView>
              ) : (
                <ChatMessageList contentMaxWidth={contentMaxWidth} {...listProps}>
                  {children}
                </ChatMessageList>
              )}
              {(composer || footnote) && (
                <Column
                  fillWidth
                  paddingX="16"
                  paddingTop="8"
                  horizontal="center"
                  testID="chat-screen-foot"
                  style={{ paddingBottom: foot }}
                >
                  <Column fillWidth gap="8" horizontal="center" maxWidth={contentMaxWidth}>
                    {composer}
                    {footnote && !keyboardOpen && (
                      <Text
                        textVariant="body-default-xs"
                        onBackground="neutral-weak"
                        align="center"
                      >
                        {footnote}
                      </Text>
                    )}
                  </Column>
                </Column>
              )}
            </Column>
            {aside && !compact && asideOpen && (
              <Column width={asideWidth} borderLeft="neutral-alpha-weak">
                <ScrollView
                  style={{ flex: 1 }}
                  accessibilityLabel={typeof asideTitle === "string" ? asideTitle : undefined}
                >
                  {aside}
                </ScrollView>
              </Column>
            )}
          </Row>
        </View>
      </Column>
      {aside && compact && (
        <Dialog open={asideOpen} onClose={() => context.setAsideOpen(false)} title={asideTitle}>
          {aside}
        </Dialog>
      )}
    </ChatScreenContext.Provider>
  );
}
