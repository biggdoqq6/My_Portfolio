import {
  Blocks,
  CodeXml,
  Database,
  PanelsTopLeft,
  Server,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { portfolio, type SkillId } from "@/data/portfolio";
import { SectionHeading } from "./section-heading";
import { LanguageStrip } from "./language-strip";
import { Reveal } from "./reveal";

const icons: Record<SkillId, LucideIcon> = {
  languages: CodeXml,
  frontend: PanelsTopLeft,
  backend: Server,
  frameworks: Blocks,
  databases: Database,
  tools: Wrench,
  ai: Sparkles,
};

export function Skills() {
  const { skills } = portfolio;
  return (
    <section
      id="skills"
      className="section section-anchor"
      aria-labelledby="skills-title"
    >
      <div className="container skills-layout">
        <Reveal>
          <SectionHeading id="skills-title" {...skills} />
          <div className="skills-landscape" aria-hidden="true" />
        </Reveal>
        <div className="skills-grid">
          {skills.categories.map((category) => {
            const Icon = icons[category.id];
            return (
              <Reveal
                key={category.id}
                className={`skill-reveal skill-${category.id}`}
              >
                <article className="skill-card">
                  <span className="skill-icon">
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <h3>{category.title}</h3>
                  {category.id === "languages" && category.items.length > 0 ? (
                    <LanguageStrip
                      description={category.description}
                      languages={category.items}
                    />
                  ) : category.items.length > 0 ? (
                    <ul className="skill-tags">
                      {category.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{category.description}</p>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
