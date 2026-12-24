import {
  CtaSection,
  FeaturesSection,
  PricingSection,
  sectionSchemas,
} from "@once-ui-system/blocks";
import { Column } from "@once-ui-system/core";

// Proof for the section backdrops (`backdrop`, `spacing`, `align`) and the
// polished pricing cards.
export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams;
  const pricing = {
    title: "Pricing",
    items: [
      {
        name: "Studio",
        price: "€19",
        period: "/ month",
        description: "For one person.",
        features: "One site\nEmail support",
        ctaLabel: "Start",
        ctaHref: "#",
      },
      {
        name: "Team",
        price: "€49",
        period: "/ month",
        description: "For a small team.",
        features: "Five sites\nPriority support\nShared library",
        ctaLabel: "Start",
        ctaHref: "#",
        badge: "Popular",
        highlighted: true,
      },
      {
        name: "Agency",
        price: "€99",
        period: "/ month",
        description: "For client work.",
        features: "Unlimited sites\nClient handover",
        ctaLabel: "Talk to us",
        ctaHref: "#",
      },
    ],
  };
  const sections = [
    <PricingSection key="plain" {...pricing} />,
    <PricingSection key="p10" {...pricing} backdrop="aurora" align="center" spacing="l" />,
    <PricingSection key="p11" {...pricing} backdrop="gradient" align="center" />,
    <FeaturesSection key="f" {...sectionSchemas.features.sample} backdrop="panel" />,
    <CtaSection key="c13" {...sectionSchemas.cta.sample} backdrop="aurora" />,
    <CtaSection key="c14" {...sectionSchemas.cta.sample} layout="split" backdrop="gradient" />,
  ];
  return (
    <Column fillWidth gap="80" paddingX="24" paddingY="80" horizontal="center">
      {show ? sections[Number(show)] : sections}
    </Column>
  );
}
