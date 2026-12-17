import {
  AppWindow, Bot, Boxes, Clapperboard, CodeXml, Compass, GraduationCap,
  Lightbulb, ShieldCheck, Terminal, type LucideIcon,
} from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { SectionHeading } from "./section-heading";
import { Sunburst } from "./sunburst";
import { Reveal } from "./reveal";

const interestIcons: Record<string, LucideIcon> = {
  "Software Development": CodeXml,
  "Web Development": AppWindow,
  "AI & Automation": Bot,
  "Video Processing": Clapperboard,
  "Developer Tools": Terminal,
  "Networking & Cybersecurity": ShieldCheck,
  "Digital Products": Boxes,
};

export function About() {
  const { about, profile } = portfolio;
  const icons = [GraduationCap, Lightbulb, Compass];
  return (
    <section
      id="about"
      className="section section-anchor"
      aria-labelledby="about-title"
    >
      <div className="container">
        <Reveal>
          <SectionHeading id="about-title" eyebrow={about.eyebrow} title={about.title} />
        </Reveal>
        <div className="about-layout">
          <Reveal className="about-story">
            {profile.bio.map((paragraph) => (
              <p className="about-bio" key={paragraph}>
                {paragraph}
              </p>
            ))}
            <blockquote className="philosophy-card">
              <p><em>{about.quote}</em></p>
              <span className="philosophy-star" aria-hidden="true">
                <Sunburst />
              </span>
            </blockquote>
          </Reveal>
          <div className="about-details">
            {about.details.map((detail, index) => {
              const Icon = icons[index];
              return (
                <Reveal key={detail.title} delay={index * 0.06}>
                  <article className="about-detail">
                    <span className="detail-icon">
                      {Icon && <Icon size={22} aria-hidden="true" />}
                    </span>
                    <div>
                      <h3>{detail.title}</h3>
                      <p>{detail.text}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
            <p className="content-note">
              <span className="note-dot" />
              {about.note}
            </p>
          </div>
        </div>
        <Reveal className="about-interests">
          <h3 className="small-label mono">{about.interests.title}</h3>
          <ul className="interest-list">
            {about.interests.items.map((interest) => {
              const Icon = interestIcons[interest] ?? CodeXml;
              return (
                <li key={interest}>
                  <Icon size={17} aria-hidden="true" />
                  {interest}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
