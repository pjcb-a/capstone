"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { validateContact, type ContactErrors, type ContactMessage } from "@/lib/contact";
import styles from "@/components/portfolio/PortfolioHome.module.css";

const fields = ["name", "email", "message"] as const;
const inputClass = "w-full min-w-0 rounded-xl border border-[var(--control-border)] bg-[var(--surface)] px-4 py-3 text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] aria-invalid:border-[var(--error)] disabled:opacity-60";

export default function ContactForm() {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [notice, setNotice] = useState("");
  const sending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const focusField = useRef<keyof ContactMessage | null>(null);

  useEffect(() => {
    if (focusField.current && status !== "sending") {
      formRef.current?.querySelector<HTMLElement>(`[name="${focusField.current}"]`)?.focus();
      focusField.current = null;
    }
  }, [errors, status]);

  function showErrors(nextErrors: ContactErrors) {
    focusField.current = fields.find(field => nextErrors[field]) ?? null;
    setErrors(nextErrors);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const result = validateContact(Object.fromEntries(values));
    setNotice("");
    setStatus("idle");
    if (!result.ok) {
      showErrors(result.errors);
      return;
    }

    setErrors({});
    sending.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const data = await response.json() as { ok?: boolean; errors?: ContactErrors; error?: string };
      if (!response.ok || !data.ok) {
        if (response.status === 400 && data.errors) {
          showErrors(data.errors);
          setStatus("idle");
        } else {
          setNotice(data.error ?? "Your message could not be sent. Please try again.");
          setStatus("error");
        }
        return;
      }
      form.reset();
      setStatus("success");
    } catch {
      setNotice("Your message could not be sent. Please check your connection and try again.");
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  function clearError(field: keyof ContactMessage) {
    setErrors(current => ({ ...current, [field]: undefined }));
    if (status === "success" || status === "error") setStatus("idle");
  }

  return (
    <form ref={formRef} className="mt-8 grid max-w-xl gap-5" onSubmit={submit} noValidate>
      {(["name", "email"] as const).map(field => (
        <div key={field} className="grid gap-1.5">
          <label className="font-semibold" htmlFor={`contact-${field}`}>
            {field === "name" ? "Your name" : "Email address"}
          </label>
          <input
            className={inputClass}
            id={`contact-${field}`}
            name={field}
            type={field === "email" ? "email" : "text"}
            autoComplete={field === "email" ? "email" : "name"}
            maxLength={field === "email" ? 254 : 100}
            required
            disabled={status === "sending"}
            aria-invalid={Boolean(errors[field])}
            aria-describedby={errors[field] ? `contact-${field}-error` : undefined}
            onChange={() => clearError(field)}
          />
          {errors[field] && <p id={`contact-${field}-error`} className="text-sm text-[var(--error)]">{errors[field]}</p>}
        </div>
      ))}
      <div className="grid gap-1.5">
        <label className="font-semibold" htmlFor="contact-message">Message</label>
        <textarea
          className={inputClass}
          id="contact-message"
          name="message"
          rows={5}
          maxLength={5000}
          required
          disabled={status === "sending"}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          onChange={() => clearError("message")}
        />
        {errors.message && <p id="contact-message-error" className="text-sm text-[var(--error)]">{errors.message}</p>}
      </div>
      <p className="text-sm text-[var(--muted)]">Your name, email and message are sent through Formspree so I can reply.</p>
      <div>
        <button className={`${styles.primaryAction} disabled:cursor-wait disabled:opacity-60`} type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
      {status === "success" && <p role="status" className="text-[var(--success)]">Thanks, your message was sent.</p>}
      {status === "error" && <p role="alert" className="text-[var(--error)]">{notice}</p>}
    </form>
  );
}
