import { TabBarItem, TabBar as TabBarRoot } from "@once-ui-system/native";
import { router, usePathname } from "expo-router";
import { nav, tabHref } from "../resources/app";

/**
 * The bottom tab bar, one tab per top-level entry in resources/app.ts. Mounted
 * once by app/(app)/_layout.tsx; edit resources/app.ts to change the tabs. It
 * holds two to five: past five, end it with a TabBarMore for the rest.
 */
export function TabBar() {
  const pathname = usePathname();
  return (
    <TabBarRoot aria-label="Main">
      {nav.map((entry) => {
        const href = tabHref(entry);
        return (
          <TabBarItem
            key={href}
            icon={entry.icon ?? "home"}
            label={entry.label}
            selected={pathname === href || pathname.startsWith(`${href}/`)}
            testID={`tab-${href.slice(1)}`}
            onPress={() => router.navigate(href as never)}
          />
        );
      })}
    </TabBarRoot>
  );
}
