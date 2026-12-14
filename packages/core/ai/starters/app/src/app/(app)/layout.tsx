import { parseSidebarCookie, sidebarCookieName } from "@once-ui-system/core";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { AppShell } from "../../components/AppShell";

// Every route in this folder renders inside the shell. It is mounted here, once,
// so the sidebar's width and fold survive navigation. A route outside the shell
// (sign-in, a landing page) goes outside (app)/.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  // The cookie is read per request, so it sits behind a Suspense boundary: with
  // `cacheComponents` (on in new Next apps) a request read outside one fails the build.
  return (
    <Suspense>
      <SavedShell>{children}</SavedShell>
    </Suspense>
  );
}

// The cookie gives the first paint the width and fold the person left the sidebar at.
async function SavedShell({ children }: { children: React.ReactNode }) {
  const saved = parseSidebarCookie((await cookies()).get(sidebarCookieName("app"))?.value);
  return <AppShell saved={saved}>{children}</AppShell>;
}
