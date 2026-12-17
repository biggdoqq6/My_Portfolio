import Image from "next/image";
import {
  ArrowUpRight,
  AudioLines,
  Braces,
  Database,
  GitFork,
  Gamepad2,
  BookOpen,
  ShoppingBag,
  LockKeyhole,
  Network,
  Scissors,
  Video,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { portfolio, type Project, type SoftwareProject } from "@/data/portfolio";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { InteractiveCard } from "./interactive-card";

const softwareIcons: Record<SoftwareProject["id"], LucideIcon> = {
  "video-dubbing": AudioLines,
  "video-processing": Video,
  "video-cutting": Scissors,
  "developer-tools": Wrench,
};

const projectIcons: Record<string, LucideIcon> = {
  "khmer-code-academy": BookOpen,
  "heang-store": ShoppingBag,
  "biggdoqq-topup": Gamepad2,
};

function ProjectNumber({ index, project }: { index: number; project: Project }) {
  const Icon = projectIcons[project.id] ?? Braces;
  return (
    <span className="project-index mono" aria-hidden="true">
      <Icon size={19} />
      {String(index + 1).padStart(2, "0")} / {String(portfolio.projects.items.length).padStart(2, "0")}
    </span>
  );
}

function ProjectVisual({ visual }: { visual: Project["visual"] }) {
  return (
    <div className={`project-art art-${visual}`} aria-hidden="true">
      <div className="art-grid" />
      {visual === "interface" && (
        <div className="mini-browser">
          <div className="mini-toolbar">
            <i />
            <i />
            <i />
            <span />
          </div>
          <div className="mini-body">
            <div className="mini-sidebar">
              <span />
              <span />
              <span />
            </div>
            <div className="mini-content">
              <div className="mini-banner">
                <Braces size={26} />
              </div>
              <div className="mini-cards">
                <i />
                <i />
                <i />
              </div>
              <div className="mini-lines">
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      )}
      {visual === "network" && (
        <div className="network-art">
          <div className="network-ring ring-outer" />
          <div className="network-ring ring-inner" />
          <span className="network-core">
            <Network size={28} />
          </span>
          {[0, 1, 2, 3].map((node) => (
            <span key={node} className={`network-node node-${node}`}>
              <i />
            </span>
          ))}
        </div>
      )}
      {visual === "database" && (
        <div className="database-art">
          <div className="data-panel data-panel-back">
            <span />
            <span />
            <span />
          </div>
          <div className="data-panel data-panel-front">
            <Database size={32} />
            <div>
              <span />
              <span />
              <span />
            </div>
          </div>
          <span className="data-spark spark-one" />
          <span className="data-spark spark-two" />
        </div>
      )}
      <span className="art-label mono">
        {visual === "interface"
          ? "INTERFACE / 01"
          : visual === "network"
            ? "CONNECT / 02"
            : "STRUCTURE / 03"}
      </span>
      <span className="art-corner">↗</span>
    </div>
  );
}

function ProjectPreview({ project }: { project: Project }) {
  const sizes = "(max-width: 899px) 85vw, (max-width: 1336px) 50vw, 640px";
  return (
    <div className="project-stage">
      <div className="project-window">
        {project.demoUrl && (
          <div className="project-address mono" aria-hidden="true">
            <LockKeyhole size={12} />
            <span>{new URL(project.demoUrl).hostname}</span>
          </div>
        )}
        <div className="project-thumbnail">
          {project.thumbnail ? (
            <Image
              src={project.thumbnail.src}
              alt={project.thumbnail.alt}
              fill
              sizes={sizes}
            />
          ) : (
            <ProjectVisual visual={project.visual} />
          )}
        </div>
      </div>
    </div>
  );
}

export function Projects() {
  const { projects } = portfolio;
  return (
    <section
      id="projects"
      className="section section-anchor"
      aria-labelledby="projects-title"
    >
      <div className="container">
        <Reveal>
          <SectionHeading id="projects-title" {...projects} />
        </Reveal>
        <div className="projects-grid">
          {projects.items.map((project, index) => (
            <Reveal key={project.id}>
              <InteractiveCard className="project-card">
                <ProjectPreview project={project} />
                <div className="project-body">
                  <ProjectNumber project={project} index={index} />
                  {project.isPlaceholder && (
                    <div className="project-meta mono">{projects.placeholderLabel}</div>
                  )}
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  {project.technologies.length > 0 && (
                    <div className="project-tags">
                      {project.technologies.map((technology, tagIndex) => (
                        <span className="tag" key={`${technology}-${tagIndex}`}>
                          {technology}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="project-links">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <GitFork size={15} aria-hidden="true" />
                        GitHub
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        aria-label={`Live Demo of ${project.title}`}
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live Demo
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </a>
                    )}
                    {!project.githubUrl && !project.demoUrl && (
                      <span className="missing-link">
                        {projects.missingLinks}
                      </span>
                    )}
                  </div>
                </div>
              </InteractiveCard>
            </Reveal>
          ))}
        </div>
        <div className="software-work">
          <Reveal>
            <h3>{projects.softwareWork.title}</h3>
            <p className="software-work-description">
              {projects.softwareWork.description}
            </p>
          </Reveal>
          <div className="software-work-grid">
            {projects.softwareWork.items.map((project, index) => {
              const Icon = softwareIcons[project.id];
              return (
                <Reveal key={project.id} delay={(index % 2) * 0.06}>
                  <article className="software-project-card">
                    <span className="software-project-icon">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <h4>{project.title}</h4>
                    <p>{project.description}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
