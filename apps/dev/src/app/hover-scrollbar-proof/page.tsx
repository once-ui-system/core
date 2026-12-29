"use client";

import { Button, Column, Dropdown, IconButton, Option, Row, Text } from "@once-ui-system/core";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

// The feature switch list of the apps: a joined state menu and More button at
// the end of each row, in a panel that scrolls. ?rows=3 fits, ?rows=30 scrolls.
function Rows() {
  const rows = Number(useSearchParams().get("rows") ?? 30);
  return (
    <Row fill horizontal="center" topRadius="l" overflow="hidden" padding="8">
      <Row
        data-testid="panel"
        height="calc(100dvh - 6rem)"
        overflowY="auto"
        horizontal="center"
        topRadius="l"
        paddingX="l"
        fillWidth
        background="surface"
        border
      >
        <Column maxWidth="m" gap="m" paddingY="32" fitHeight minHeight="100%">
          {Array.from({ length: rows }, (_, index) => (
            <Row
              key={`row-${index + 1}`}
              fillWidth
              border
              radius="l"
              paddingX="20"
              paddingY="16"
              vertical="center"
              horizontal="between"
            >
              <Text textVariant="label-strong-m">Feature {index + 1}</Text>
              <Row gap="-1" vertical="center">
                <Dropdown
                  placement="bottom-end"
                  trigger={
                    <Button
                      size="s"
                      variant="secondary"
                      corners="left"
                      weight="default"
                      suffixIcon="chevronDown"
                      label="New"
                    />
                  }
                >
                  <Column padding="4" minWidth="16rem">
                    <Option value="new" label="New" />
                  </Column>
                </Dropdown>
                <Dropdown
                  placement="bottom-end"
                  trigger={
                    <IconButton
                      size="m"
                      icon="moreHorizontal"
                      variant="secondary"
                      corners="right"
                      tooltip="More"
                      aria-label={`More: ${index + 1}`}
                    />
                  }
                >
                  <Column padding="4" minWidth="14rem">
                    <Option value="early" label="Early access" />
                  </Column>
                </Dropdown>
              </Row>
            </Row>
          ))}
        </Column>
      </Row>
    </Row>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Rows />
    </Suspense>
  );
}
