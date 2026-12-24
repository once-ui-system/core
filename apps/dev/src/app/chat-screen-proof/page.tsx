"use client";

import { Column } from "@once-ui-system/core";
import { useState } from "react";
import { ChatProof } from "./ChatProof";

// ChatScreen on its own, filling the window: ?empty=1 starts with no messages.
export default function ChatScreenProof() {
  const [empty] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("empty"),
  );
  return (
    <Column position="fixed" top="0" left="0" right="0" bottom="0" background="surface">
      <ChatProof empty={empty} />
    </Column>
  );
}
