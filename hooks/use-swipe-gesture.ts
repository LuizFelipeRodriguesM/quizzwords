"use client";

import { useRef, useEffect, useCallback, useState } from "react";

interface SwipeGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwiping?: (direction: "left" | "right" | "up" | "down", progress: number) => void;
  onSwipeEnd?: () => void;
  threshold?: number;
  preventScroll?: boolean;
}

interface SwipeState {
  isSwiping: boolean;
  direction: "left" | "right" | "up" | "down" | null;
  deltaX: number;
  deltaY: number;
  progress: number;
}

export function useSwipeGesture<T extends HTMLElement>(options: SwipeGestureOptions = {}) {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onSwiping,
    onSwipeEnd,
    threshold = 50,
    preventScroll = false,
  } = options;

  const ref = useRef<T>(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const [swipeState, setSwipeState] = useState<SwipeState>({
    isSwiping: false,
    direction: null,
    deltaX: 0,
    deltaY: 0,
    progress: 0,
  });

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    startX.current = touch.clientX;
    startY.current = touch.clientY;
    setSwipeState({
      isSwiping: true,
      direction: null,
      deltaX: 0,
      deltaY: 0,
      progress: 0,
    });
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!startX.current && !startY.current) return;

      const touch = e.touches[0];
      const deltaX = touch.clientX - startX.current;
      const deltaY = touch.clientY - startY.current;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // Determine direction
      let direction: "left" | "right" | "up" | "down" | null = null;
      if (absX > absY) {
        direction = deltaX > 0 ? "right" : "left";
        if (preventScroll) e.preventDefault();
      } else {
        direction = deltaY > 0 ? "down" : "up";
      }

      const progress = Math.min(Math.max(absX, absY) / threshold, 1);

      setSwipeState({
        isSwiping: true,
        direction,
        deltaX,
        deltaY,
        progress,
      });

      if (onSwiping && direction) {
        onSwiping(direction, progress);
      }
    },
    [threshold, preventScroll, onSwiping]
  );

  const handleTouchEnd = useCallback(() => {
    const { deltaX, deltaY } = swipeState;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    if (absX > threshold && absX > absY) {
      if (deltaX > 0) {
        onSwipeRight?.();
      } else {
        onSwipeLeft?.();
      }
    } else if (absY > threshold && absY > absX) {
      if (deltaY > 0) {
        onSwipeDown?.();
      } else {
        onSwipeUp?.();
      }
    }

    onSwipeEnd?.();
    
    setSwipeState({
      isSwiping: false,
      direction: null,
      deltaX: 0,
      deltaY: 0,
      progress: 0,
    });
    
    startX.current = 0;
    startY.current = 0;
  }, [swipeState, threshold, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onSwipeEnd]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    element.addEventListener("touchstart", handleTouchStart, { passive: true });
    element.addEventListener("touchmove", handleTouchMove, { passive: !preventScroll });
    element.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener("touchstart", handleTouchStart);
      element.removeEventListener("touchmove", handleTouchMove);
      element.removeEventListener("touchend", handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, preventScroll]);

  return { ref, swipeState };
}

