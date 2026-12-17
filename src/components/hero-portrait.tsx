"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import photo from "../../public/images/heang-cutout.png";
import ink from "../../public/images/heang-ink.webp";
import { InkSky } from "./ink-sky";
import { mountInkPortrait } from "./ink-portrait";

export function HeroPortrait({ name }: { name: string }) {
  const birds = useRef<SVGSVGElement>(null);
  const root = useRef<HTMLButtonElement>(null);
  const original = useRef<HTMLImageElement>(null);
  const illustration = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (birds.current && root.current && original.current && illustration.current && canvas.current) {
      return mountInkPortrait(root.current, original.current, illustration.current, canvas.current, birds.current);
    }
  }, []);

  return (
    <button
      className="hero-portrait"
      ref={root}
      type="button"
      aria-label={`Ink Wash portrait of ${name}`}
      aria-pressed="false"
      data-playing="false"
      disabled
    >
      <InkSky svgRef={birds} />
      <span className="portrait-frame">
        <Image
          ref={original}
          className="portrait-photo"
          src={photo}
          alt={`Portrait of ${name}`}
          sizes="(max-width: 520px) 74vw, (max-width: 899px) 382px, (max-width: 1400px) 34vw, 464px"
          preload
        />
        <Image ref={illustration} className="portrait-ink" src={ink} unoptimized loading="eager" alt="" />
        <canvas ref={canvas} aria-hidden="true" />
      </span>
    </button>
  );
}
