"use client";

import { useInView } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import styles from "./reveal.module.css";

type RevealProps = {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
  delay?: number;
  duration?: number;
  distance?: number;
};

function ScrollEntry({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const arrived = useInView(ref, { once: true });
  return (
    <div
      ref={ref}
      className={[styles.entry, className].filter(Boolean).join(" ")}
      data-arrived={arrived}
      style={{ "--delay": `${delay}s` } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function Reveal(props: RevealProps) {
  if (!props.immediate) return <ScrollEntry {...props} />;

  const { children, className, delay = 0, duration = 0.5, distance = 16 } = props;
  // Start above-the-fold animation at first paint, independently of hydration.
  return (
    <div
      className={[styles.immediate, className].filter(Boolean).join(" ")}
      style={{
        "--reveal-distance": `${distance}px`,
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
      } as CSSProperties}
    >
      {children}
    </div>
  );
}
