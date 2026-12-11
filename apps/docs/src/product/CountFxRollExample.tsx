'use client';

import { useState } from 'react';
import { Button, Column } from "@once-ui-system/core";
import { CountFx } from "@once-ui-system/fx";

const VALUES = [1284, 1307, 24860, 9999, 10000, 87412];

export const CountFxRollExample = () => {
  const [index, setIndex] = useState(0);

  return (
    <Column fillWidth gap="24" horizontal="start">
      <CountFx
        textVariant="display-strong-l"
        value={VALUES[index]}
        from={0}
        separator=","
        effect="roll"
        duration={1500}
      />
      <Button
        size="s"
        variant="secondary"
        prefixIcon="refresh"
        onClick={() => setIndex((current) => (current + 1) % VALUES.length)}
      >
        Next value
      </Button>
    </Column>
  );
};
