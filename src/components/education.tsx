import { CodeXml, GraduationCap } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

export function Education() {
  const { education } = portfolio;
  const entries = education.entries.filter((entry) => !entry.isPlaceholder);
  return (
    <section
      id="education"
      className="section section-anchor"
      aria-labelledby="education-title"
    >
      <div className="container education-layout">
        <Reveal>
          <SectionHeading id="education-title" {...education} />
        </Reveal>
        <div className="timeline">
          {entries.map((entry, index) => {
            const Icon =
              entry.kind === "education" ? GraduationCap : CodeXml;
            return (
              <Reveal key={entry.id} delay={index * 0.06}>
                <article className="timeline-entry">
                  <span className="timeline-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="timeline-content">
                    <div className="timeline-meta mono">
                      <span>{entry.kind === "education" ? "UNIVERSITY" : "PERSONAL PROJECTS"}</span>
                      <span>{entry.period}</span>
                    </div>
                    <h3>{entry.title}</h3>
                    <p className="timeline-organization">
                      {entry.organization}
                    </p>
                    <p className="timeline-description">{entry.description}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
