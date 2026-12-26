import { useState } from "react";
import { View } from "react-native";
import {
  ChatComposer,
  ChatMessage,
  ChatScreen,
  Column,
  Heading,
  IconButton,
  Line,
  Markdown,
  Text,
  useChatScreen,
} from "../src";

const at = (h: number, m: number) => new Date(2026, 11, 26, h, m);

function Header() {
  const { asideOpen, setAsideOpen } = useChatScreen();
  return (
    <>
      <Column flex={1}>
        <Heading textVariant="heading-strong-m">Weekend in Bergen</Heading>
      </Column>
      <IconButton
        icon="info"
        variant="tertiary"
        aria-label="Trip details"
        onPress={() => setAsideOpen(!asideOpen)}
      />
    </>
  );
}

/** An assistant's chat: full-width answers, reactions, and the trip in a side panel. */
export function Concierge() {
  const [counts, setCounts] = useState<Record<string, number>>({ "👍": 1 });
  return (
    <View style={{ height: "100%" }}>
      <ChatScreen
        background="page"
        header={<Header />}
        footnote="Answers can be wrong"
        composer={<ChatComposer onSend={() => {}} onAttach={() => {}} />}
        asideTitle="Trip details"
        aside={
          <Column padding="16" gap="12">
            <Text textVariant="label-strong-m">Fri 8 to Sun 10 January</Text>
            <Line />
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              Two guests, one room with a harbour view.
            </Text>
          </Column>
        }
      >
        <ChatMessage from="self" time={at(9, 30)}>
          What should we do on Saturday if it rains?
        </ChatMessage>
        <ChatMessage
          variant="answer"
          name="Fjell"
          avatarProps={{ value: "F" }}
          time={at(9, 30)}
          reactions={{
            counts,
            value: ["👍"],
            onReact: (emoji, on) =>
              setCounts((now) => ({ ...now, [emoji]: (now[emoji] ?? 0) + (on ? 1 : -1) })),
          }}
        >
          <Markdown>
            {
              "Three places within **ten minutes** of your hotel:\n\n- KODE art museums, open 10 to 17\n- The fish market hall, for lunch\n- Bryggens Museum, under the old wharf"
            }
          </Markdown>
        </ChatMessage>
        <ChatMessage from="self" time={at(9, 32)}>
          Book lunch at the market for 12:30, please
        </ChatMessage>
        <ChatMessage
          variant="answer"
          name="Fjell"
          avatarProps={{ value: "F" }}
          time={at(9, 32)}
          actionsPlacement="below"
          reactions={{ counts: {}, onReact: () => {} }}
          actions={<IconButton icon="copy" size="s" variant="tertiary" aria-label="Copy" />}
        >
          Done. A table for two at 12:30, by the window.
        </ChatMessage>
      </ChatScreen>
    </View>
  );
}
