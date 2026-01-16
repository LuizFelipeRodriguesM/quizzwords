"use client";

import { useRef, useEffect, useCallback, useState } from "react";

interface PullToRefreshOptions {
  onRefresh: () => void | Promise<void>;
  threshold?: number;
  maxPull?: number;
}

interface PullState {
  isPulling: boolean;
  pullDistance: number;
  isRefreshing: boolean;
  progress: number;
}

export function usePullToRefresh<T extends HTMLElement>(options: PullToRefreshOptions) {
  const { onRefresh, threshold = 80, maxPull = 120 } = options;

  const ref = useRef<T>(null);
  const startY = useRef(0);
  const currentY = useRef(0);
  const [pullState, setPullState] = useState<PullState>({
    isPulling: false,
    pullDistance: 0,
    isRefreshing: false,
    progress: 0,
  });

  const handleTouchStart = useCallback((e: TouchEvent) => {
    // Only start pull if at top of scroll
    const element = ref.current;
    if (!element || element.scrollTop > 0) return;

    startY.current = e.touches[0].clientY;
    setPullState((prev) => ({ ...prev, isPulling: true }));
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!startY.current || pullState.isRefreshing) return;

      const element = ref.current;
      if (!element || element.scrollTop > 0) return;

      currentY.current = e.touches[0].clientY;
      const pullDistance = Math.max(0, currentY.current - startY.current);

      if (pullDistance > 0) {
        e.preventDefault();
        const clampedDistance = Math.min(pullDistance, maxPull);
        const progress = Math.min(clampedDistance / threshold, 1);

        setPullState((prev) => ({
          ...prev,
          pullDistance: clampedDistance,
          progress,
        }));
      }
    },
    [pullState.isRefreshing, threshold, maxPull]
  );

  const handleTouchEnd = useCallback(async () => {
    if (pullState.isRefreshing) return;

    const pullDistance = pullState.pullDistance;

    if (pullDistance >= threshold) {
      setPullState((prev) => ({
        ...prev,
        isRefreshing: true,
        pullDistance: threshold,
      }));

      try {
        await onRefresh();
      } finally {
        setPullState({
          isPulling: false,
          pullDistance: 0,
          isRefreshing: false,
          progress: 0,
        });
      }
    } else {
      setPullState({
        isPulling: false,
        pullDistance: 0,
        isRefreshing: false,
        progress: 0,
      });
    }

    startY.current = 0;
    currentY.current = 0;
  }, [pullState.pullDistance, pullState.isRefreshing, threshold, onRefresh]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    element.addEventListener("touchstart", handleTouchStart, { passive: true });
    element.addEventListener("touchmove", handleTouchMove, { passive: false });
    element.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener("touchstart", handleTouchStart);
      element.removeEventListener("touchmove", handleTouchMove);
      element.removeEventListener("touchend", handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { ref, pullState };
}

