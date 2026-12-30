"use client";

import React, { type ReactNode, useEffect, useRef, useState } from "react";
import { useLabels } from "../internal/localeLabels.js";
import { Button } from "./Button.js";
import { Column } from "./Column.js";
import { Row } from "./Row.js";
import { Spinner } from "./Spinner.js";
import { Text } from "./Text.js";

export interface InfiniteScrollLabels {
  /** The spinner's name while a page loads. */
  loading: string;
  /** Shown at the end of the list when a page fails to load. */
  failed: string;
  /** The button that tries that page again. */
  retry: string;
}

const DEFAULT_LABELS: InfiniteScrollLabels = {
  loading: "Loading",
  failed: "Couldn't load more",
  retry: "Try again",
};

export interface InfiniteScrollProps<T> extends React.ComponentProps<typeof Row> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  /** Resolve `false` at the end. A rejection shows "Try again". */
  loadMore: () => Promise<boolean>;
  loading?: boolean;
  threshold?: number;
  labels?: Partial<InfiniteScrollLabels>;
  className?: string;
}

function InfiniteScroll<T>({
  items,
  renderItem,
  loadMore,
  loading = false,
  threshold = 200,
  labels: ownLabels,
  ...flex
}: InfiniteScrollProps<T>) {
  const labels = useLabels("infiniteScroll", DEFAULT_LABELS, ownLabels);
  const [hasMore, setHasMore] = useState(true);
  const [failed, setFailed] = useState(false);
  const [isLoading, setIsLoading] = useState(loading);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Keep internal loading in sync with prop
  useEffect(() => {
    setIsLoading(loading);
  }, [loading]);

  const handleLoadMore = async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    setFailed(false);
    try {
      const more = await loadMore();
      setHasMore(more);
    } catch (error) {
      console.error("Error loading more items:", error);
      setFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // After a failure the next try is the reader's, not the observer's.
    if (!hasMore || isLoading || failed) return;

    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          handleLoadMore();
        }
      },
      {
        root: null,
        rootMargin: `0px 0px ${threshold}px 0px`,
        threshold: 0,
      },
    );

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [items.length, hasMore, isLoading, failed, threshold]);

  return (
    <>
      {items.map((item, index) => (
        <React.Fragment key={index}>{renderItem(item, index)}</React.Fragment>
      ))}

      {/* Sentinel at the end */}
      <Row {...flex}>
        <div ref={sentinelRef} style={{ height: 1, width: 1 }} />
      </Row>

      {isLoading && (
        <Column fillWidth horizontal="center" padding="24">
          <Spinner size="m" aria-label={labels.loading} />
        </Column>
      )}
      {failed && !isLoading && (
        <Column fillWidth horizontal="center" padding="24" gap="12">
          <Text role="status" textVariant="body-default-s" onBackground="neutral-weak">
            {labels.failed}
          </Text>
          <Button type="button" size="s" variant="secondary" onClick={handleLoadMore}>
            {labels.retry}
          </Button>
        </Column>
      )}
    </>
  );
}

InfiniteScroll.displayName = "InfiniteScroll";

export { InfiniteScroll };
