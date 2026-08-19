'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

type UseFetchFn<T> = (cursor?: string) => Promise<{
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}>;

export function useInfiniteScroll<T>(fetchFn: UseFetchFn<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const cursorRef = useRef<string | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const initialLoadDone = useRef(false);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const result = await fetchFn(cursorRef.current ?? undefined);
      setItems((prev) => [...prev, ...result.data]);
      cursorRef.current = result.nextCursor;
      setHasMore(result.hasMore);
    } catch (error) {
      console.error('Failed to load more:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, loading, hasMore]);

  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      loadMore();
    }
  }, [loadMore]);

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect();
      if (!node) return;

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting && hasMore && !loading) {
          loadMore();
        }
      });

      observerRef.current.observe(node);
    },
    [hasMore, loading, loadMore],
  );

  const reset = useCallback(() => {
    setItems([]);
    cursorRef.current = null;
    setHasMore(true);
    initialLoadDone.current = false;
  }, []);

  return { items, loading, hasMore, sentinelRef, reset, setItems };
}
