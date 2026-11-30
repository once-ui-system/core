import { LANDING_STRUCTURE_IDS, LandingPage, landingExamplePlans } from "@once-ui-system/blocks";
import { notFound } from "next/navigation";
import { artwork } from "./artwork";

// The landing kit's three structures, each drawn from its worked plan with
// hand-built artwork for its demo product: /landing-kit-proof/scene,
// /editorial and /document.

export function generateStaticParams() {
  return LANDING_STRUCTURE_IDS.map((structure) => ({ structure }));
}

export default async function LandingKitProof({
  params,
}: {
  params: Promise<{ structure: string }>;
}) {
  const { structure } = await params;
  const plan = landingExamplePlans[structure as keyof typeof landingExamplePlans];
  if (!plan) notFound();
  return <LandingPage plan={plan} renderArtwork={(name) => artwork(name)} />;
}
