"use client";

import { useRef, type ReactNode } from "react";
import { usePointerTilt } from "@/hooks/use-pointer-tilt";

export function InteractiveCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const pointerHandlers = usePointerTilt(ref, 3);

  return (
    <article ref={ref} className={className} {...pointerHandlers}>
      {children}
    </article>
  );
}
