"use client";

import { CodeXml } from "lucide-react";
import { useInView } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import styles from "./language-strip.module.css";

const icons: Record<string, string> = {
  C: "c",
  "C++": "cplusplus",
  Python: "python",
  JavaScript: "javascript",
  TypeScript: "typescript",
  Dart: "dart",
};

export function LanguageStrip({
  description,
  languages,
}: {
  description: string;
  languages: string[];
}) {
  const strip = useRef<HTMLDivElement>(null);
  const visible = useInView(strip);
  const reducedMotion = usePrefersReducedMotion();

  const items = languages.map((name) => (
    <li key={name}>
      {icons[name] ? (
        <Image
          src={`/languages/${icons[name]}.svg`}
          alt=""
          width={36}
          height={36}
          loading="eager"
          fetchPriority="low"
          unoptimized
        />
      ) : (
        <CodeXml size={36} aria-hidden="true" />
      )}
      {name}
    </li>
  ));

  return (
    <>
      <p className={styles.description}>{description}</p>
      <div
        ref={strip}
        className={styles.strip}
        data-running={visible && !reducedMotion}
      >
        <ul aria-label="Programming language examples">{items}</ul>
        {!reducedMotion && <ul aria-hidden="true">{items}</ul>}
      </div>
    </>
  );
}
