const chapter: Record<string, string> = {
  "about-title": "01",
  "skills-title": "02",
  "projects-title": "03",
  "education-title": "04",
  "contact-title": "05",
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  const lines = title.split("\n");
  return (
    <div className="section-heading">
      <p className="eyebrow mono">
        <span aria-hidden="true">{chapter[id]}</span>
        {eyebrow}
      </p>
      <h2 id={id}>
        {lines.map((line, index) => {
          const split = index === lines.length - 1 ? line.lastIndexOf(" ") + 1 : 0;
          return (
            <span className="title-mask" key={line}>
              <span className="title-line">
                {split ? <>{line.slice(0, split)}<em>{line.slice(split)}</em></> : line}
              </span>
            </span>
          );
        })}
      </h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}
