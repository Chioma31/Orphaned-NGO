"use client";

import { useId, useState, type FormEvent } from "react";
import { en } from "@/content/en";
import { newsletterSchema } from "@/lib/validation/newsletter";

export function NewsletterForm() {
  const id = useId();
  const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({
    status: "idle",
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = newsletterSchema.safeParse({ email: form.get("email"), website: form.get("website") ?? "" });
    if (!parsed.success) {
      setState({ status: "error", message: parsed.error.issues[0]?.message });
      return;
    }
    setState({ status: "sending" });
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setState(response.ok ? { status: "sent" } : { status: "error", message: data?.error ?? en.contact.genericError });
    } catch {
      setState({ status: "error", message: en.contact.genericError });
    }
  }

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-xl bg-white/10 p-4 text-sm text-white">
        {en.blog.newsletter.sent}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3">
      <label htmlFor={`${id}-email`} className="sr-only">
        {en.blog.newsletter.placeholder}
      </label>
      <input
        id={`${id}-email`}
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder={en.blog.newsletter.placeholder}
        aria-invalid={state.status === "error"}
        aria-describedby={state.status === "error" ? `${id}-error` : undefined}
        className="block w-full rounded-full border border-white/30 bg-white px-5 py-3 text-sm text-ink placeholder:text-muted focus:ring-2 focus:ring-white focus:outline-none"
      />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state.status === "error" ? (
        <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-white">
          {state.message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={state.status === "sending"}
        className="min-h-11 w-full rounded-full bg-navy px-6 py-3 text-xs font-bold tracking-button text-white uppercase transition hover:bg-ink disabled:opacity-60"
      >
        {en.blog.newsletter.button}
      </button>
    </form>
  );
}
