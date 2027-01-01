import { useState } from "react";
import { Column, Heading, PageTabs, PieChart, StyleScope, Text } from "../src";

const TYPE = {
  display: {
    weight: { strong: 700 },
    letterSpacing: "-0.03em",
    xl: { size: 72, s: { size: "clamp(2rem, 12vw, 3.5rem)" } },
  },
};

/** PageTabs in both looks, a type scale of its own, and a sorted PieChart. */
export function Project() {
  const [screen, setScreen] = useState("/project/payments");
  const [range, setRange] = useState("month");
  return (
    <StyleScope config={{ typography: TYPE }} fill background="page" padding="16" gap="20">
      <Column gap="4">
        <Text
          textVariant="label-strong-xs"
          onBackground="brand-medium"
          letterSpacing="wider"
          uppercase
        >
          Project
        </Text>
        <Heading textVariant="display-strong-xl">Fjell cabins</Heading>
      </Column>
      <PageTabs
        aria-label="Project"
        value={screen}
        onSelect={(tab) => setScreen(tab.href)}
        tabs={[
          { href: "/project", label: "Overview" },
          { href: "/project/files", label: "Files", badge: 12 },
          { href: "/project/messages", label: "Messages", prefixIcon: "chat" },
          { href: "/project/contract", label: "Contract" },
          { href: "/project/payments", label: "Payments" },
        ]}
      />
      <PageTabs
        aria-label="Range"
        look="segmented"
        value={range}
        onSelect={(tab) => setRange(tab.value ?? tab.href)}
        tabs={[
          { href: "/month", value: "month", label: "Month" },
          { href: "/year", value: "year", label: "Year" },
        ]}
      />
      <PieChart
        title="Costs"
        sort
        ring={{ inner: 55, outer: 90 }}
        data={[
          { name: "Permits", value: 3 },
          { name: "Timber", value: 700 },
          { name: "Labour", value: 297 },
        ]}
      />
    </StyleScope>
  );
}
