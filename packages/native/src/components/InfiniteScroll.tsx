import {
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FlatList, type FlatListProps, View } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Button } from "./Button";
import { Column, type FlexProps, flexStyle } from "./Flex";
import { splitScrollStyle } from "./Scroller";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { useRefreshControl } from "./useRefreshControl";

export interface InfiniteScrollLabels {
  /** Read out while a page loads. */
  loading: string;
  /** Shown at the end of the list when a page fails to load. */
  failed: string;
  /** The button that tries that page again. */
  retry: string;
}

const LABELS: InfiniteScrollLabels = {
  loading: "Loading more",
  failed: "Couldn't load more",
  retry: "Try again",
};

export interface InfiniteScrollProps<T>
  extends Omit<FlexProps, "children" | "overflow" | "direction" | "wrap">,
    Pick<
      FlatListProps<T>,
      | "keyExtractor"
      | "ListHeaderComponent"
      | "ListEmptyComponent"
      | "keyboardShouldPersistTaps"
      | "onScroll"
      | "scrollEventThrottle"
    > {
  /** What has been loaded so far. */
  items: readonly T[];
  /** How to render one. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Fetch the next page. Resolve `false` when there is nothing left. */
  loadMore: () => Promise<boolean>;
  /** Whether a fetch you started yourself is in flight; nothing loads meanwhile. */
  loading?: boolean;
  /** How far from the end, in points, to start loading. */
  threshold?: number;
  /** Pull to refresh, as `Scroller`'s. Loading starts over after it. */
  onRefresh?: () => unknown;
  refreshing?: boolean;
  labels?: Partial<InfiniteScrollLabels>;
}

function InfiniteScrollInner<T>(
  {
    items,
    renderItem,
    loadMore,
    loading = false,
    threshold = 200,
    onRefresh,
    refreshing,
    labels: labelsProp,
    keyExtractor,
    ListEmptyComponent,
    ...props
  }: InfiniteScrollProps<T>,
  ref: ForwardedRef<FlatList<T>>,
) {
  const theme = useTheme();
  const labels = useLabels("infiniteScroll", LABELS, labelsProp);
  const [status, setStatus] = useState<"idle" | "loading" | "failed" | "done">("idle");
  const [viewport, setViewport] = useState(0);
  // Each load has a number, so a page that lands after a refresh changes nothing.
  const run = useRef(0);
  const busy = useRef(false);

  const load = async () => {
    if (busy.current || loading) return;
    busy.current = true;
    run.current += 1;
    const mine = run.current;
    setStatus("loading");
    let next: "idle" | "failed" | "done";
    try {
      next = (await loadMore()) ? "idle" : "done";
    } catch (error) {
      console.error("InfiniteScroll: loadMore failed", error);
      next = "failed";
    }
    if (mine !== run.current) return;
    busy.current = false;
    setStatus(next);
  };

  const startOver = () => {
    run.current += 1;
    busy.current = false;
    setStatus("idle");
  };
  const refreshControl = useRefreshControl(
    onRefresh &&
      (() => {
        startOver();
        return onRefresh();
      }),
    refreshing,
  );

  // An empty list has no end to reach, so its first page is asked for here.
  const empty = items.length === 0;
  const latest = useRef(load);
  latest.current = load;
  useEffect(() => {
    if (empty) latest.current();
  }, [empty]);

  const { style, rest, userStyle, hidden } = flexStyle(theme, { direction: "column", ...props });
  const { outer, content } = splitScrollStyle(style);
  // The list keeps off-screen rows as one spacer, which `gap` would count as a
  // row and the content would jump. A separator between rows does not.
  const { gap, rowGap, columnGap: _, ...contentStyle } = content;
  const space = rowGap ?? gap;
  // Kept between renders: a new component type would remount every separator.
  const separator = useMemo(
    () => (space ? () => <View style={{ height: space }} /> : undefined),
    [space],
  );
  if (hidden) return null;
  const waiting = loading || status === "loading";

  return (
    <FlatList
      ref={ref}
      showsVerticalScrollIndicator={false}
      {...rest}
      data={items}
      keyExtractor={keyExtractor}
      renderItem={({ item, index }) => <>{renderItem(item, index)}</>}
      ItemSeparatorComponent={separator}
      ListEmptyComponent={waiting || status === "failed" ? undefined : ListEmptyComponent}
      ListFooterComponent={
        waiting ? (
          <Column fillWidth center padding="24">
            <Spinner size="m" aria-label={labels.loading} />
          </Column>
        ) : status === "failed" ? (
          <Column fillWidth center padding="24" gap="12" aria-live="polite">
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              {labels.failed}
            </Text>
            <Button size="s" variant="secondary" onPress={load}>
              {labels.retry}
            </Button>
          </Column>
        ) : undefined
      }
      onLayout={(event) => {
        setViewport(event.nativeEvent.layout.height);
        rest.onLayout?.(event);
      }}
      // FlatList counts in screens, core in pixels.
      onEndReachedThreshold={viewport > 0 ? threshold / viewport : 0.5}
      onEndReached={() => {
        if (status === "idle") load();
      }}
      refreshControl={refreshControl}
      style={[outer, userStyle]}
      contentContainerStyle={[{ flexGrow: 1 }, contentStyle]}
    />
  );
}

/**
 * Core's `InfiniteScroll` as a `FlatList`: it asks for the next page before the
 * end is reached and draws only the rows near the screen, so a long feed stays
 * light. A page that fails leaves a "Try again" button instead of ending the
 * list, since a phone loses its connection often. It scrolls itself: give it
 * the screen, not a place inside a `Scroller`.
 */
export const InfiniteScroll = forwardRef(InfiniteScrollInner) as <T>(
  props: InfiniteScrollProps<T> & { ref?: Ref<FlatList<T>> },
) => ReactElement | null;
