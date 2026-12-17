"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2800);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Copied");
    } catch {
      setMessage("Select the email to copy it manually.");
    }
  }

  return (
    <button type="button" className="copy-email" onClick={copy} aria-label="Copy email address">
      {message === "Copied" ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
      <span role="status" aria-live="polite">{message}</span>
    </button>
  );
}
