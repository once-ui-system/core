"use client";

import {
  NewsletterOptIn,
  NewsletterSetting,
  NewsletterSignup,
  newsletterLabelsHu,
} from "@once-ui-system/blocks";
import { Column } from "@once-ui-system/core";
import { useState } from "react";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The three newsletter blocks, English above and Hungarian below. */
export default function NewsletterProof() {
  const [optIn, setOptIn] = useState(false);
  const [on, setOn] = useState(false);
  return (
    <Column fillWidth gap="48" padding="32" horizontal="center">
      <NewsletterSignup onSubscribe={() => wait(400)} />
      <Column maxWidth={480} gap="24">
        <NewsletterOptIn checked={optIn} onCheckedChange={setOptIn} />
        <NewsletterSetting on={on} onChange={setOn} />
        <NewsletterSetting on={false} onChange={() => {}} unavailable labels={newsletterLabelsHu} />
      </Column>
      <NewsletterSignup
        labels={newsletterLabelsHu}
        onSubscribe={async () => {
          await wait(200);
          throw new Error("Ez a cím nem fogad leveleket.");
        }}
      />
    </Column>
  );
}
