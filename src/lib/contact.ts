export interface ContactDraft {
  name: string;
  email: string;
  message: string;
}
export type ContactResult =
  { ok: true; url: string } | { ok: false; reason: "unconfigured" | "invalid" };

export function hasContactEmail(email: string | null): email is string {
  return email !== null && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function createContactDraft(
  recipient: string | null,
  draft: ContactDraft,
): ContactResult {
  if (!hasContactEmail(recipient)) return { ok: false, reason: "unconfigured" };
  const name = draft.name.trim();
  const email = draft.email.trim();
  const message = draft.message.trim();
  if (!name || !hasContactEmail(email) || !message)
    return { ok: false, reason: "invalid" };
  const subject = `Portfolio enquiry from ${name}`;
  const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  const address = encodeURIComponent(recipient).replace("%40", "@");
  return {
    ok: true,
    url: `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  };
}
