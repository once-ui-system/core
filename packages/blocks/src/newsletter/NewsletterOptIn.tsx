"use client";

import { Checkbox } from "@once-ui-system/core";
import type React from "react";
import { type NewsletterLabels, resolveNewsletterLabels } from "./labels.js";

export interface NewsletterOptInProps
  extends Omit<React.ComponentProps<typeof Checkbox>, "label" | "checked" | "onCheckedChange"> {
  /** Ticked or not. Starts unticked: consent is never pre-checked. */
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** The consent sentence. Defaults to `labels.consent`. */
  label?: React.ReactNode;
  labels?: Partial<NewsletterLabels>;
}

/**
 * The newsletter box for a sign-up form. The app decides what ticking it does
 * (a cookie the dashboard reads once the address is confirmed, or a field the
 * sign-up sends): this block only asks.
 */
export function NewsletterOptIn({
  checked,
  onCheckedChange,
  label,
  labels,
  id = "newsletter-opt-in",
  ...rest
}: NewsletterOptInProps) {
  return (
    <Checkbox
      id={id}
      label={label ?? resolveNewsletterLabels(labels).consent}
      checked={checked}
      onCheckedChange={(next) => onCheckedChange(next)}
      {...rest}
    />
  );
}
