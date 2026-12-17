import {
  ArrowUpRight,
  GitFork,
  UsersRound,
  Link as LinkIcon,
  Mail,
} from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { hasContactEmail } from "@/lib/contact";
import { ContactForm } from "./contact-form";
import { CopyEmail } from "./copy-email";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

export function Contact() {
  const { contact } = portfolio;
  const { email } = contact;
  const links = contact.socialLinks.filter((link) => link.url);
  return (
    <section
      id="contact"
      className="section contact-section section-anchor"
      aria-labelledby="contact-title"
    >
      <div className="container">
        <Reveal>
          <div className="contact-panel">
            <div className="contact-copy">
              <SectionHeading id="contact-title" {...contact} />
              <div className="mail-art" aria-hidden="true">
                <span className="mail-sheet" />
              </div>
              <div className="contact-methods">
                {hasContactEmail(email) && (
                  <div className="email-row">
                    <a
                      className="contact-method"
                      href={`mailto:${email}`}
                    >
                      <span className="contact-icon">
                        <Mail size={20} aria-hidden="true" />
                      </span>
                      <span>
                        <small>Email</small>
                        {email}
                      </span>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                    <CopyEmail email={email} />
                  </div>
                )}
                <div className="social-links">
                  {links.map((social) => {
                    const Icon =
                      social.kind === "github"
                        ? GitFork
                        : social.kind === "linkedin"
                          ? UsersRound
                          : LinkIcon;
                    return (
                      <a
                        key={social.label}
                        href={social.url ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Icon size={17} aria-hidden="true" />
                        {social.label}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
            <ContactForm
              recipient={contact.email}
              unavailable={contact.unavailable}
              note={contact.formNote}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
