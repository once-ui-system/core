"use client";

import { Column, TabBar, TabBarItem } from "@once-ui-system/core";
import { useState } from "react";

// Five tabs with long words in three languages, in each look of the bar. Open
// it at 320, 375 and 390 px. Each box holds its own bar: a transform makes the
// box what `position: fixed` is measured from.
const icons = ["home", "people", "document", "briefcase", "banknotes"] as const;
const words = {
  en: ["Overview", "Clients", "Contracts", "Projects", "Finances"],
  hu: ["Áttekintés", "Ügyfelek", "Szerződések", "Projektek", "Pénzügyek"],
  de: ["Übersicht", "Kunden", "Verträge", "Projekte", "Einstellungen"],
};

type Look = "floating" | "glass" | "docked";

const Bar = ({
  lang,
  variant,
  first = 2,
}: {
  lang: keyof typeof words;
  variant: Look;
  first?: number;
}) => {
  const [at, setAt] = useState(first);
  return (
    <Column
      fillWidth
      style={{ height: "5.5rem", transform: "translateZ(0)" }}
      data-box={`${lang}-${variant}`}
    >
      <TabBar showBelow={false} spacer={false} variant={variant} aria-label={`${lang} ${variant}`}>
        {words[lang].map((label, i) => (
          <TabBarItem
            key={label}
            icon={icons[i]}
            label={label}
            selected={i === at}
            badge={i === 4 ? 3 : i === 1}
            onClick={() => setAt(i)}
          />
        ))}
      </TabBar>
    </Column>
  );
};

export default function TabBarLabelProof() {
  return (
    <Column position="fixed" top="0" left="0" right="0" paddingY="16" background="page">
      {(["en", "hu", "de"] as const).map((lang) => (
        <Bar key={lang} lang={lang} variant="floating" />
      ))}
      <Bar lang="hu" variant="glass" first={0} />
      <Bar lang="hu" variant="docked" />
    </Column>
  );
}
