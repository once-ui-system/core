"use client";

import { Column, Setting, Switch, Text } from "@once-ui-system/core";
import type React from "react";
import { type NewsletterLabels, resolveNewsletterLabels } from "./labels.js";

export interface NewsletterSettingProps
  extends Omit<React.ComponentProps<typeof Column>, "onChange"> {
  /** Subscribed or not; `undefined` while it loads. */
  on: boolean | undefined;
  /** Called with the new choice. Saving it, and putting it back if that fails, is the app's. */
  onChange: (on: boolean) => void;
  /** Saving, or still loading `on`. */
  loading?: boolean;
  /** The newsletter is not set up: the switch is off and says so. */
  unavailable?: boolean;
  labels?: Partial<NewsletterLabels>;
}

/** Account settings' newsletter row: a `Setting` with a `Switch`, the consent as its description. */
export function NewsletterSetting({
  on,
  onChange,
  loading,
  unavailable,
  labels: labelsProp,
  ...rest
}: NewsletterSettingProps) {
  const labels = resolveNewsletterLabels(labelsProp);
  return (
    <Column fillWidth gap="8" {...rest}>
      <Setting
        label={labels.setting}
        description={labels.consent}
        control={
          <Switch
            id="newsletter-setting"
            aria-label={labels.setting}
            checked={on ?? false}
            loading={loading || on === undefined}
            disabled={unavailable}
            onCheckedChange={(next) => onChange(next)}
          />
        }
      />
      {unavailable && (
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {labels.unavailable}
        </Text>
      )}
    </Column>
  );
}
