"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent,
  type RefObject,
} from "react";

const POINTER_QUERY = "(min-width: 1100px) and (pointer: fine) and (hover: hover)";

/** Imperative, frame-batched transforms; pointer movement never rerenders content. */
export function usePointerTilt(
  targetRef: RefObject<HTMLElement | null>,
  maxTilt: number,
) {
  const enabled = useRef(false);
  const frame = useRef(0);
  const bounds = useRef<DOMRect | null>(null);
  const pointer = useRef({ x: 0, y: 0 });

  const reset = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    bounds.current = null;
    targetRef.current?.style.setProperty("--tilt-x", "0deg");
    targetRef.current?.style.setProperty("--tilt-y", "0deg");
  }, [targetRef]);

  useEffect(() => {
    const target = targetRef.current;
    const finePointer = window.matchMedia(POINTER_QUERY);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      enabled.current =
        finePointer.matches && !reducedMotion.matches && !document.hidden;
      reset();
    };
    update();
    finePointer.addEventListener("change", update);
    reducedMotion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("resize", reset);
    window.addEventListener("scroll", reset, { passive: true });
    window.addEventListener("blur", reset);
    return () => {
      enabled.current = false;
      reset();
      // React may already have cleared the ref when passive cleanup runs.
      target?.style.setProperty("--tilt-x", "0deg");
      target?.style.setProperty("--tilt-y", "0deg");
      finePointer.removeEventListener("change", update);
      reducedMotion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("resize", reset);
      window.removeEventListener("scroll", reset);
      window.removeEventListener("blur", reset);
    };
  }, [reset, targetRef]);

  const move = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!enabled.current || event.pointerType !== "mouse") return;
      bounds.current ??= event.currentTarget.getBoundingClientRect();
      pointer.current = { x: event.clientX, y: event.clientY };
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        const box = bounds.current;
        const target = targetRef.current;
        if (!enabled.current || !box || !target || !box.width || !box.height)
          return;
        const clamp = (value: number) => Math.max(-1, Math.min(1, value));
        const x = clamp(((pointer.current.x - box.left) / box.width - 0.5) * 2);
        const y = clamp(((pointer.current.y - box.top) / box.height - 0.5) * 2);
        target.style.setProperty("--tilt-x", `${-y * maxTilt}deg`);
        target.style.setProperty("--tilt-y", `${x * maxTilt}deg`);
      });
    },
    [maxTilt, targetRef],
  );

  return {
    onPointerMove: move,
    onPointerLeave: reset,
    onPointerCancel: reset,
  };
}
