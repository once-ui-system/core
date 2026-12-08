"use client";

import { Button, Column, Heading, Icon, Text } from "@once-ui-system/core";
import type { ReactNode } from "react";
import { useBillingLabels } from "./shared.js";

export interface UpgradeNoticeProps {
  /** The feature's name, as the heading says it: "Analytics". */
  feature: string;
  /** Where "See plans" goes, such as the billing page or `?settings=plans`. */
  href?: string;
  /** Called by "See plans" instead of a link. */
  onUpgrade?: () => void;
  /** Replaces the default line under the heading. */
  children?: ReactNode;
}

/** Shown in place of a page or panel whose feature the current plan does not include. */
export function UpgradeNotice({ feature, href, onUpgrade, children }: UpgradeNoticeProps) {
  const labels = useBillingLabels();
  return (
    <Column fillWidth horizontal="center" paddingX="16" paddingY="64" gap="16">
      <Icon name="rocket" box tone="brand" size="l" />
      <Heading as="h2" textVariant="heading-strong-l" align="center">
        {labels.upgrade.title(feature)}
      </Heading>
      <Text as="p" textVariant="body-default-m" onBackground="neutral-weak" align="center">
        {children ?? labels.upgrade.body}
      </Text>
      {(href || onUpgrade) && (
        <Button href={href} onClick={onUpgrade} arrowIcon>
          {labels.upgrade.action}
        </Button>
      )}
    </Column>
  );
}
