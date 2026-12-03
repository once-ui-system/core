import { parseSidebarCookie, sidebarCookieName } from "@once-ui-system/core";
import { cookies } from "next/headers";
import { AppShell } from "../../components/AppShell";

// Every route in this folder renders inside the shell. It is mounted here, once,
// so the sidebar's width and fold survive navigation. The cookie gives the first
// paint the width the person left it at. A route outside the shell (sign-in, a
// landing page) goes outside (app)/.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const saved = parseSidebarCookie((await cookies()).get(sidebarCookieName("app"))?.value);
  return <AppShell saved={saved}>{children}</AppShell>;
}
