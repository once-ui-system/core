"use client";

import {
  Breadcrumbs,
  Column,
  LabelsProvider,
  type LocaleLabels,
  Pagination,
  SegmentedControl,
  Slider,
  Switch,
} from "@once-ui-system/core";
import { ar } from "@once-ui-system/core/locales/ar";
import { hu } from "@once-ui-system/core/locales/hu";
import { useState } from "react";

const LANGUAGES: Record<
  string,
  { dir: "ltr" | "rtl"; labels: LocaleLabels; crumbs: string[]; notify: string; volume: string }
> = {
  en: {
    dir: "ltr",
    labels: {},
    crumbs: ["Home", "Settings", "Notifications"],
    notify: "Email me about replies",
    volume: "Volume",
  },
  hu: {
    dir: "ltr",
    labels: hu,
    crumbs: ["Kezdőlap", "Beállítások", "Értesítések"],
    notify: "Kérek e-mailt a válaszokról",
    volume: "Hangerő",
  },
  ar: {
    dir: "rtl",
    labels: ar,
    crumbs: ["الرئيسية", "الإعدادات", "الإشعارات"],
    notify: "راسلني عند وصول الردود",
    volume: "مستوى الصوت",
  },
};

/**
 * The same controls in English, Hungarian and Arabic: the pack names the
 * buttons (hover the pager's arrows, or read them with a screen reader), and
 * `dir="rtl"` mirrors the layout, the chevrons and the arrow keys.
 */
export function RtlLocaleExample() {
  const [lang, setLang] = useState("ar");
  const [on, setOn] = useState(true);
  const [volume, setVolume] = useState(60);
  const language = LANGUAGES[lang];
  return (
    <Column fillWidth gap="16">
      <SegmentedControl
        buttons={[
          { value: "en", label: "English" },
          { value: "hu", label: "Magyar" },
          { value: "ar", label: "العربية" },
        ]}
        aria-label="Language"
        value={lang}
        onValueChange={setLang}
      />
      <LabelsProvider labels={language.labels}>
        <Column
          key={lang}
          dir={language.dir}
          lang={lang}
          fillWidth
          gap="20"
          padding="20"
          radius="l"
          border="neutral-alpha-medium"
          background="surface"
        >
          <Breadcrumbs
            items={language.crumbs.map((label, index) =>
              index === language.crumbs.length - 1 ? { label } : { label, href: "#" },
            )}
          />
          <Switch label={language.notify} checked={on} onCheckedChange={setOn} />
          <Slider label={language.volume} value={volume} onValueChange={setVolume} />
          <Pagination total={12} defaultPage={4} />
        </Column>
      </LabelsProvider>
    </Column>
  );
}
