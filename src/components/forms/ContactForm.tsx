"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { en } from "@/content/en";
import { CONTACT_SUBJECTS } from "@/content/options";
import { postJson } from "@/lib/fetch";
import { cn } from "@/lib/utils";
import { contactSchema, isContactSubject, type ContactInput } from "@/lib/validation/contact";
import { ariaFor, Field, FormError, Honeypot, inputClass, SubmitButton } from "./fields";
import { useQueryPrefill } from "./useQueryPrefill";

const empty: ContactInput = { name: "", email: "", phone: "", subject: "general", message: "", website: "" };

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: empty });
  // Links like "Contact us to partner" pass ?subject=partnership.
  useQueryPrefill("subject", (value) => isContactSubject(value) && setValue("subject", value));

  async function onSubmit(values: ContactInput) {
    const result = await postJson("/api/contact", values);
    setServerError(result.ok ? null : (result.error ?? en.contact.genericError));
    if (result.ok) {
      reset(empty);
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-2xl border border-primary/30 bg-mint p-8 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-10 text-primary-dark" />
        <p className="mt-4 font-semibold text-ink">{en.contact.success}</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-6 text-sm font-semibold text-primary-dark underline underline-offset-4"
        >
          {en.contact.sendAnother}
        </button>
      </div>
    );
  }

  const f = en.contact.fields;
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label={f.name} error={errors.name?.message} required>
          <input
            {...ariaFor("contact-name", errors.name?.message)}
            autoComplete="name"
            className={inputClass}
            {...register("name")}
          />
        </Field>
        <Field id="contact-email" label={f.email} error={errors.email?.message} required>
          <input
            {...ariaFor("contact-email", errors.email?.message)}
            type="email"
            autoComplete="email"
            className={inputClass}
            {...register("email")}
          />
        </Field>
        <Field id="contact-phone" label={f.phone} error={errors.phone?.message}>
          <input
            {...ariaFor("contact-phone", errors.phone?.message)}
            type="tel"
            autoComplete="tel"
            className={inputClass}
            {...register("phone")}
          />
        </Field>
        <Field id="contact-subject" label={f.subject} error={errors.subject?.message} required>
          <select
            {...ariaFor("contact-subject", errors.subject?.message)}
            className={inputClass}
            {...register("subject")}
          >
            {Object.entries(CONTACT_SUBJECTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="contact-message" label={f.message} error={errors.message?.message} required>
        <textarea
          {...ariaFor("contact-message", errors.message?.message)}
          rows={6}
          className={cn(inputClass, "resize-y")}
          {...register("message")}
        />
      </Field>
      <Honeypot {...register("website")} />
      <FormError message={serverError} />
      <SubmitButton pending={isSubmitting} label={en.contact.send} pendingLabel={en.contact.sending} />
    </form>
  );
}
