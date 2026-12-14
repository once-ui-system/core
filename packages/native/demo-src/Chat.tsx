import { View } from "react-native";
import {
  ChatComposer,
  ChatMessage,
  ChatMessageList,
  Column,
  ConversationItem,
  Line,
  TypingIndicator,
} from "../src";

const at = (h: number, m: number) => new Date(2026, 11, 14, h, m);

/** A guest chat from the Tavilio app: inbox rows on top, the conversation below. */
export function Chat({ inbox = false }: { inbox?: boolean }) {
  if (inbox) {
    return (
      <Column fill background="page" padding="8" gap="2">
        <ConversationItem
          name="Ana Kovács"
          preview="Can we bring a high chair?"
          time="9:41"
          unread={2}
          avatarProps={{ value: "AK" }}
        />
        <ConversationItem
          name="Table 4"
          preview=""
          typing
          time="9:38"
          avatarProps={{ value: "T4" }}
        />
        <ConversationItem
          name="Márton"
          preview="Thanks, see you Friday"
          time="Mon"
          selected
          avatarProps={{ value: "M" }}
        />
      </Column>
    );
  }
  return (
    <View style={{ height: 844 }}>
      <Column fill background="page">
        <ChatMessageList stack>
          <ChatMessage name="Ana Kovács" avatarProps={{ value: "AK" }} time={at(9, 30)}>
            Hi! Do you have a table for four tonight at 7?
          </ChatMessage>
          <ChatMessage name="Ana Kovács" avatarProps={{ value: "AK" }} time={at(9, 31)}>
            We have a baby with us.
          </ChatMessage>
          <ChatMessage from="self" time={at(9, 35)} status="read">
            Yes, table 6 by the window is free. I've put a high chair there.
          </ChatMessage>
          <ChatMessage from="self" time={at(9, 40)} status="failed" onRetry={() => {}}>
            See you at 7!
          </ChatMessage>
          <TypingIndicator label="Ana is typing" />
        </ChatMessageList>
        <Line />
        <ChatComposer padding="12" onSend={() => {}} onAttach={() => {}} />
      </Column>
    </View>
  );
}
