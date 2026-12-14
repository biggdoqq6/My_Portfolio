"use client";

import { CodeXml } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePointerTilt } from "@/hooks/use-pointer-tilt";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { createOrbit } from "./portrait-orbit";

export function HeroPortrait({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const pointerHandlers = usePointerTilt(frameRef, 4);
  const [visible, setVisible] = useState(false);
  const playing = visible && !reducedMotion;
  const orbit = useRef<ReturnType<typeof createOrbit>>(undefined);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const portrait = frameRef.current;
    if (!root || !canvas || !portrait) return;

    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(root);
    document.addEventListener("visibilitychange", update);

    const start = () => {
      orbit.current = createOrbit(canvas, portrait);
      orbit.current?.play(root.dataset.playing === "true");
    };
    const lost = (event: Event) => {
      event.preventDefault();
      orbit.current?.destroy();
      orbit.current = undefined;
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", start);
    start();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", start);
      orbit.current?.destroy();
    };
  }, []);

  useEffect(() => {
    orbit.current?.play(playing);
  }, [playing]);

  return (
    <div
      ref={rootRef}
      className="hero-portrait"
      data-playing={playing}
      onPointerMove={playing ? pointerHandlers.onPointerMove : undefined}
      onPointerLeave={pointerHandlers.onPointerLeave}
      onPointerCancel={pointerHandlers.onPointerCancel}
    >
      <div className="portrait-halo" aria-hidden="true" />
      <canvas className="portrait-orbit" ref={canvasRef} aria-hidden="true" />
      <div className="portrait-orbit-fallback" aria-hidden="true" />
      <figure ref={frameRef} className="portrait-frame">{children}</figure>
      <div className="code-key" aria-hidden="true">
        <CodeXml strokeWidth={2.5} />
      </div>
    </div>
  );
}
