import { RuntimeSurfaces } from "./RuntimeSurfaces";

export const metadata = { title: "Runtime catalog proof" };

/**
 * One dashboard sent the way an agent would send it: once as a json-render
 * spec, once as A2UI messages. `?protocol=json-render|a2ui|both` and
 * `?theme=dark|light` pick what the screenshots show.
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ protocol?: string; theme?: string }>;
}) {
  const { protocol, theme } = await searchParams;
  return (
    <RuntimeSurfaces
      protocol={protocol === "a2ui" || protocol === "json-render" ? protocol : "both"}
      theme={theme === "light" ? "light" : "dark"}
    />
  );
}
