"use client";

import { type ConsentChoice, OAuthConsent } from "@once-ui-system/blocks";
import { useEffect, useState } from "react";

const venues: ConsentChoice[] = [
  { id: "fjell", name: "Fjell Coffee", description: "fjell.tavilio.app · Owner", icon: "coffee" },
  { id: "halden", name: "Halden & Co", description: "halden.tavilio.app · Admin", icon: "store" },
  { id: "ember", name: "Ember Studio", description: "ember.tavilio.app · Admin", icon: "fire" },
  {
    id: "north",
    name: "North Climbing",
    description: "Staff only: ask an owner to connect it",
    icon: "carabiner",
    disabled: true,
  },
];

const more: ConsentChoice[] = ["Birch", "Cove", "Dune", "Elm", "Fern", "Grove", "Harbor", "Isle"].map(
  (name) => ({ id: name.toLowerCase(), name: `${name} Bakery`, description: "Admin", icon: "store" }),
);

export default function OAuthConsentProof() {
  const [selected, setSelected] = useState<string[]>(["fjell", "halden"]);
  // ?many shows a long list, to check that it scrolls inside the card.
  const [items, setItems] = useState(venues);
  useEffect(() => {
    if (window.location.search.includes("many")) setItems([...venues, ...more]);
  }, []);
  return (
    <OAuthConsent
      client={{ value: "C" }}
      clientName="Claude"
      product={{ src: "/trademarks/icon-light.svg" }}
      productName="Once UI"
      title="Claude wants to use Tavilio"
      subtitle="Signed in as lorant@example.com"
      choices={{
        title: "Venues it can use",
        selectAllLabel: "Select all",
        items,
        selected,
        onSelectedChange: setSelected,
      }}
      permissions={{
        title: "Claude will be able to",
        items: [
          { icon: "eye", text: "See bookings, events, menus and your site" },
          { icon: "edit", text: "Make the changes an admin of each venue could make" },
        ],
        note: "It never sees passwords or payment details.",
      }}
      notes={["You will go back to claude.ai.", "Disconnect it in Settings at any time."]}
      approveLabel={`Connect ${selected.length || ""} ${selected.length === 1 ? "venue" : "venues"}`.replace("  ", " ")}
      denyLabel="Deny"
      onApprove={() => {}}
      onDeny={() => {}}
    />
  );
}
