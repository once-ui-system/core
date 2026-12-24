import { type ReactElement, useState } from "react";
import { RefreshControl, type RefreshControlProps } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

/**
 * Pull to refresh for a scroll view, tinted from the theme. The spinner shows
 * until the promise `onRefresh` returns settles, unless `refreshing` drives it.
 */
export function useRefreshControl(
  onRefresh?: () => unknown,
  refreshing?: boolean,
): ReactElement<RefreshControlProps> | undefined {
  const theme = useTheme();
  const [pending, setPending] = useState(false);
  if (!onRefresh) return undefined;
  const refresh = () => {
    const result = onRefresh();
    if (refreshing === undefined && result instanceof Promise) {
      setPending(true);
      result.finally(() => setPending(false));
    }
  };
  return (
    <RefreshControl
      refreshing={refreshing ?? pending}
      onRefresh={refresh}
      tintColor={theme.color("neutral-on-background-weak")}
      colors={[theme.color("brand-solid-strong")]}
      progressBackgroundColor={theme.color("surface-background")}
    />
  );
}
