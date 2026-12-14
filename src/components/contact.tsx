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
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

export function Contact() {
  const { contact } = portfolio;
  const emailConfigured = hasContactEmail(contact.email);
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
                {emailConfigured && (
                  <a
                    className="contact-method"
                    href={`mailto:${contact.email}`}
                  >
                    <span className="contact-icon">
                      <Mail size={20} aria-hidden="true" />
                    </span>
                    <span>
                      <small>Email</small>
                      {contact.email}
                    </span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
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
