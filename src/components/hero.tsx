import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import Image from "next/image";
import portrait from "../../public/images/heang-cutout.png";
import { HeroPortrait } from "./hero-portrait";
import { Sunburst } from "./sunburst";
import { Reveal } from "./reveal";

export function Hero() {
  const { profile, hero } = portfolio;
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="hero section-anchor"
    >
      <div className="container hero-layout">
        <div className="hero-content">
          <Reveal immediate duration={0.5} distance={14}>
            <p className="hero-greeting">
              <Sunburst />
              Hi, I’m <strong>{profile.name}</strong>
            </p>
          </Reveal>
          <Reveal immediate duration={0.65} distance={24} delay={0.06}>
            <h1 id="hero-title">
              {hero.headline[0]}
              <br />
              <em>{hero.headline[1]}</em>
            </h1>
          </Reveal>
          <Reveal immediate duration={0.55} distance={16} delay={0.12}>
            <p className="hero-role">{profile.role}</p>
          </Reveal>
          <Reveal immediate duration={0.55} distance={16} delay={0.18}>
            <p className="hero-description">{profile.introduction}</p>
          </Reveal>
          <Reveal immediate duration={0.55} distance={16} delay={0.24}>
            <div className="hero-actions">
              <a href="#projects" className="button button-primary">
                {hero.primaryCta}
                <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a href="#contact" className="button button-secondary">
                {hero.secondaryCta}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
        <HeroPortrait>
          <Image
            src={portrait}
            alt={`Portrait of ${profile.name}`}
            className="portrait-photo"
            fill
            preload
            placeholder="empty"
            sizes="(max-width: 699px) calc(100vw - 40px), (max-width: 899px) 520px, (max-width: 1099px) 440px, 620px"
          />
        </HeroPortrait>
      </div>
      <div className="container hero-bottom">
        <a href="#about" className="scroll-cue">
          <ArrowDown size={15} aria-hidden="true" />
          {hero.scrollLabel}
        </a>
      </div>
    </section>
  );
}
