"use client";

import { useId, useState, type FormEvent } from "react";
import { CONTACT_EMAIL, CONTACT_ENDPOINT } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "mailto" | "error";

function mailtoHref(email: string, message: string) {
  const subject = encodeURIComponent("CV Studio - hello");
  const body = encodeURIComponent(`${message || "Hi Liran,"}\n\nFrom: ${email}`);
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

/**
 * Compact inline form. POSTs JSON { email, message, source } to
 * NEXT_PUBLIC_CONTACT_ENDPOINT when set; otherwise opens a mailto: draft
 * addressed to NEXT_PUBLIC_CONTACT_EMAIL.
 */
export function ContactForm({ source }: { source: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!CONTACT_ENDPOINT) {
      window.location.href = mailtoHref(email, message);
      setStatus("mailto");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, message, source }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col">
      <label htmlFor={`${id}-e`} className="t-label font-bold text-ink">
        Leave an email
      </label>
      <input
        id={`${id}-e`}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@domain.com"
        className="field mt-2"
      />
      <label htmlFor={`${id}-m`} className="t-label mt-3.5 text-meta">
        Message (optional)
      </label>
      <textarea
        id={`${id}-m`}
        rows={2}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="A product chat, or ping me when the next tool ships."
        className="field mt-2 resize-none"
      />
      <button type="submit" disabled={status === "sending"} className="btn btn-solid group mt-3 h-11 px-4 text-[15px]">
        {status === "sending" ? "Sending…" : "Send message"}
        <span aria-hidden className="transition-transform duration-500 ease-bass group-hover:translate-x-1">
          →
        </span>
      </button>
      <p className="mt-2 min-h-[1.45em] text-[13px] font-medium text-meta" aria-live="polite">
        {status === "idle" && (CONTACT_ENDPOINT ? "No list. No spam." : "Opens your mail app.")}
        {status === "sent" && <span className="font-semibold text-signal">Received. Thank you.</span>}
        {status === "mailto" && "Draft opened in your mail app."}
        {status === "error" && (
          <a className="font-semibold text-signal underline underline-offset-2" href={mailtoHref(email, message)}>
            Could not send. Use email instead.
          </a>
        )}
      </p>
    </form>
  );
}
