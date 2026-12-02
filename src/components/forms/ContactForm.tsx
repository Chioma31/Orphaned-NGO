"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { buttonClasses } from "@/components/ui/Button";
import { contactSubjectLabels, en } from "@/content/en";
import { cn } from "@/lib/utils";
import { CONTACT_SUBJECTS, contactSchema, type ContactInput, type ContactSubject } from "@/lib/validation/contact";

const inputClass =
  "block w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink placeholder:text-muted/70 transition focus:border-primary-dark focus:ring-2 focus:ring-primary/30 focus:outline-none aria-invalid:border-red-600";

function Field({
  id,
  label,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-bold tracking-wider text-slate uppercase">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-red-700">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ContactForm({ defaultSubject = "general" }: { defaultSubject?: ContactSubject }) {
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: defaultSubject, message: "", website: "" },
  });

  async function onSubmit(values: ContactInput) {
    setServerError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setServerError(data?.error ?? en.contact.genericError);
        setStatus("error");
        return;
      }
      reset({ name: "", email: "", phone: "", subject: defaultSubject, message: "", website: "" });
      setStatus("sent");
    } catch {
      setServerError(en.contact.genericError);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-primary/30 bg-mint p-8 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-10 text-primary-dark" />
        <p className="mt-4 font-semibold text-ink">{en.contact.success}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm font-semibold text-primary-dark underline underline-offset-4"
        >
          {en.contact.sendAnother}
        </button>
      </div>
    );
  }

  const describedBy = (name: keyof ContactInput) => (errors[name] ? `contact-${name}-error` : undefined);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label={en.contact.fields.name} error={errors.name?.message} required>
          <input
            id="contact-name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name")}
            className={inputClass}
            {...register("name")}
          />
        </Field>
        <Field id="contact-email" label={en.contact.fields.email} error={errors.email?.message} required>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy("email")}
            className={inputClass}
            {...register("email")}
          />
        </Field>
        <Field id="contact-phone" label={en.contact.fields.phone} error={errors.phone?.message}>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy("phone")}
            className={inputClass}
            {...register("phone")}
          />
        </Field>
        <Field id="contact-subject" label={en.contact.fields.subject} error={errors.subject?.message} required>
          <select
            id="contact-subject"
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={describedBy("subject")}
            className={inputClass}
            {...register("subject")}
          >
            {CONTACT_SUBJECTS.map((value) => (
              <option key={value} value={value}>
                {contactSubjectLabels[value]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="contact-message" label={en.contact.fields.message} error={errors.message?.message} required>
        <textarea
          id="contact-message"
          rows={6}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy("message")}
          className={cn(inputClass, "resize-y")}
          {...register("message")}
        />
      </Field>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      {serverError ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
          {serverError}
        </p>
      ) : null}

      <button type="submit" disabled={isSubmitting} className={buttonClasses({ fullWidth: true, size: "lg" })}>
        {isSubmitting ? en.contact.sending : en.contact.send}
      </button>
    </form>
  );
}
