"use client";

import { ArrowUpRight, Mail, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createContactDraft, hasContactEmail } from "@/lib/contact";

export function ContactForm({
  recipient,
  unavailable,
  note,
}: {
  recipient: string | null;
  unavailable: string;
  note: string;
}) {
  const configured = hasContactEmail(recipient);
  const [status, setStatus] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = createContactDraft(recipient, {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
    });
    if (!result.ok) {
      setStatus(
        result.reason === "unconfigured"
          ? unavailable
          : "Please enter your name, a valid email, and a message.",
      );
      return;
    }
    setStatus(
      "Your email draft is ready. Complete and send it in your email app.",
    );
    window.location.href = result.url;
  };
  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit}
      aria-label="Contact form"
    >
      <div className="form-heading">
        <span className="mono small-label">
          <Mail size={14} aria-hidden="true" />
          LEAVE A MESSAGE
        </span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </div>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="contact-name">Your name</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            required
            maxLength={100}
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">Email address</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            maxLength={254}
          />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="contact-message">Your message</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder="Tell me what you have in mind…"
          rows={5}
          required
          maxLength={5000}
        />
      </div>
      <button
        className="button button-primary form-submit"
        type="submit"
        disabled={!configured}
        aria-describedby="contact-form-note"
      >
        Prepare email
        <Send size={16} aria-hidden="true" />
      </button>
      <p id="contact-form-note" className="form-note">
        {configured ? note : unavailable}
      </p>
      <p className="form-status" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
