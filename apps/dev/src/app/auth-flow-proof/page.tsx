"use client";

import {
  AuthFlow,
  type AuthLayout,
  type AuthManifest,
  authLabelsHu,
  createDemoAuthAdapter,
} from "@once-ui-system/blocks";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";

// The sign-in flow drawn from an app.json's auth section on the in-memory
// adapter, for the demo brand Fjell. ?layout=split|fullBleed, ?lang=hu,
// ?view=sign-up|forgot|reset|two-factor, ?closed=1 (invite-only), ?mascot=1, ?plan=pro|free.
// demo@example.com / password123 signs in; every code is 123456.

function Proof() {
  const params = useSearchParams();
  const layout = (params.get("layout") ?? "centered") as AuthLayout;
  const manifest = useMemo<AuthManifest>(
    () => ({
      app: { name: "Fjell", home: "/auth-flow-proof" },
      auth: {
        signIn: "/auth-flow-proof",
        methods: ["password", "magicLink", "emailCode"],
        providers: ["google", "github"],
        signUp: params.get("closed") ? false : { consent: "checkbox", fields: ["name"] },
        plans: {
          free: { name: "Free" },
          pro: { name: "Pro", price: "$12 a month", next: "/auth-flow-proof?paid=1" },
        },
        legal: { terms: "/terms-of-use", privacy: "/privacy-policy" },
        layout,
      },
    }),
    [layout, params],
  );
  const adapter = useMemo(() => createDemoAuthAdapter(), []);
  return (
    <AuthFlow
      key={layout}
      manifest={manifest}
      adapter={adapter}
      labels={params.get("lang") === "hu" ? authLabelsHu : undefined}
      mascot={Boolean(params.get("mascot"))}
      onSignedIn={(next) => console.info(`Signed in, going to ${next}`)}
    />
  );
}

export default function AuthFlowProof() {
  return (
    <Suspense>
      <Proof />
    </Suspense>
  );
}
