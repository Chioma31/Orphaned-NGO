"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ariaFor, Field, FormError, inputClass, labelClass, SubmitButton } from "@/components/forms/fields";
import { AccentBar } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { IN_KIND_CATEGORIES, type InKindCategory } from "@/content/options";
import { postJson } from "@/lib/fetch";
import type { GatewayName } from "@/lib/payments/gateway";
import { feeToCover, formatMoney, toMinor } from "@/lib/payments/money";
import { cn } from "@/lib/utils";
import { donationSchema, minimumAmount, type DonationInput } from "@/lib/validation/donation";
import { useQueryPrefill } from "@/components/forms/useQueryPrefill";
import { AmountPicker } from "./AmountPicker";
import type { DonateConfig, DonatePrefill } from "./types";

const t = en.donate;

/** Two-option toggle (donation type, currency, payment method). */
function Segmented<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: [V, string][];
  onChange: (value: V) => void;
}) {
  return (
    <fieldset>
      <legend className={labelClass}>{label}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-full bg-soft p-1">
        {options.map(([optionValue, optionLabel]) => (
          <button
            key={optionValue}
            type="button"
            aria-pressed={value === optionValue}
            onClick={() => onChange(optionValue)}
            className={cn(
              "min-h-11 rounded-full text-sm font-semibold transition",
              value === optionValue ? "bg-white text-primary-dark shadow-sm" : "text-muted hover:text-ink",
            )}
          >
            {optionLabel}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Checkbox({ children, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate">
      <input type="checkbox" className="size-5 rounded border-border accent-primary-dark" {...props} />
      {children}
    </label>
  );
}

/**
 * The donation form, used in the modal and on /donate. On /donate,
 * `causeFromQuery` pre-selects ?cause=<project id> (e.g. a shared link).
 */
export function DonateForm({
  config,
  prefill = {},
  causeFromQuery = false,
}: {
  config: DonateConfig;
  prefill?: DonatePrefill;
  causeFromQuery?: boolean;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  // True once the payment window is opening: the page is about to navigate away.
  const [redirecting, setRedirecting] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DonationInput>({
    resolver: zodResolver(donationSchema(config.minAmount)),
    defaultValues: {
      type: prefill.type ?? "one_time",
      kind: "cash",
      inKindCategory: null,
      fundraiserId: prefill.fundraiser?.id ?? null,
      causeId: prefill.causeId ?? null,
      // Most donors give in dollars, so USD is the default whenever it is enabled.
      currency: "USD", // donations are in dollars only
      amount: prefill.amount,
      name: "",
      email: "",
      phone: "",
      anonymous: false,
      coverFee: false,
      method: config.methods[0]?.name ?? "paystack",
    },
  });
  useQueryPrefill("cause", (value) => {
    const id = Number(value);
    if (causeFromQuery && config.causes.some((cause) => cause.id === id)) setValue("causeId", id);
  });
  const [type, currency, amount, coverFee, method, kind, inKindCategory] = useWatch({
    control,
    name: ["type", "currency", "amount", "coverFee", "method", "kind", "inKindCategory"],
  });

  // Only offer methods that can take this currency and donation type.
  const methods = config.methods.filter(
    (option) => option.currencies.includes(currency) && (type === "one_time" || option.supportsMonthly),
  );
  const methodAllowed = methods.some((option) => option.name === method);
  useEffect(() => {
    if (!methodAllowed && methods[0]) setValue("method", methods[0].name);
  }, [methodAllowed, methods, setValue]);

  async function onSubmit(values: DonationInput) {
    setServerError(null);
    const result = await postJson<{ redirectUrl: string; reference: string; accessCode?: string | null }>(
      "/api/donations/initialize",
      values,
    );
    if (!result.ok) {
      setServerError(result.error ?? t.genericError);
      return;
    }
    setRedirecting(true);
    const { redirectUrl, reference, accessCode } = result;
    const goToCheckout = () => window.location.assign(redirectUrl);
    if (!accessCode) return goToCheckout();

    // Paystack pop-up on this page. The server already created the payment, so
    // amount and currency come from there, not the browser. If the pop-up
    // cannot load (blocked script, old browser), fall back to Paystack's page.
    try {
      const { default: PaystackPop } = await import("@paystack/inline-js");
      new PaystackPop().resumeTransaction(accessCode, {
        // The server still verifies the payment before showing the thank-you page.
        // A full page load on purpose: the verify API route answers with a redirect.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        onSuccess: () => window.location.assign(`/api/donations/verify?reference=${encodeURIComponent(reference)}`),
        onCancel: () => {
          setRedirecting(false);
          setServerError(t.cancelled);
        },
        onError: goToCheckout,
      });
    } catch {
      goToCheckout();
    }
  }

  const minor = Number.isFinite(amount) && amount > 0 ? toMinor(amount) : 0;
  const fee = coverFee && minor ? feeToCover(minor, currency, method) : 0;
  const busy = isSubmitting || redirecting;

  return (
    <div>
      {config.testMode ? (
        <p className="mb-5 rounded-lg bg-amber-100 px-4 py-2 text-center text-xs font-bold tracking-wider text-amber-900 uppercase">
          {t.testMode}
        </p>
      ) : null}
      {prefill.fundraiser ? (
        <p className="mb-5 rounded-xl bg-soft px-4 py-3 text-center text-sm text-slate">
          {t.supporting} <strong className="text-ink">{prefill.fundraiser.title}</strong>
        </p>
      ) : (
        <div className="relative mb-6 h-36 overflow-hidden rounded-2xl sm:h-40">
          <Image
            src="/images/donate/banner.webp"
            alt={t.bannerAlt}
            fill
            sizes="(min-width: 640px) 400px, 90vw"
            className="object-cover"
            priority
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent"
          />
          <p className="absolute inset-x-4 bottom-3 font-serif text-base leading-snug font-semibold text-white">
            {t.bannerText}
          </p>
        </div>
      )}
      <h2 className="text-center font-serif text-2xl font-black text-ink uppercase">{t.title}</h2>
      <AccentBar center className="mt-3" />
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
        <Lock aria-hidden="true" className="size-3.5" /> {t.secure}
      </p>

      {config.methods.length === 0 ? (
        <p className="mt-8 rounded-xl bg-soft p-5 text-center text-sm">
          {t.unavailable}{" "}
          <Link href="/contact?subject=donation" className="font-semibold text-primary-dark underline">
            {en.hero.contactUs}
          </Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
          <Segmented
            label={t.type}
            value={type}
            options={[
              ["one_time", t.oneTime],
              ["monthly", t.monthly],
            ]}
            onChange={(value) => setValue("type", value)}
          />

          <Segmented
            label={t.kind}
            value={kind}
            options={[
              ["cash", t.inCash],
              ["in_kind", t.inKind],
            ]}
            onChange={(value) => {
              setValue("kind", value);
              if (value === "cash") setValue("inKindCategory", null);
            }}
          />

          {kind === "in_kind" ? (
            <fieldset>
              <legend className={labelClass}>{t.inKindCategory}</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.entries(IN_KIND_CATEGORIES) as [InKindCategory, string][]).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={inKindCategory === value}
                    onClick={() => setValue("inKindCategory", value, { shouldValidate: true })}
                    className={cn(
                      "group overflow-hidden rounded-xl border-2 text-left transition",
                      inKindCategory === value
                        ? "border-primary-dark ring-2 ring-primary-dark/30"
                        : "border-transparent hover:border-primary-dark/50",
                    )}
                  >
                    <span className="relative block h-20">
                      <Image
                        src={`/images/donate/${value}.webp`}
                        alt=""
                        fill
                        sizes="140px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </span>
                    <span
                      className={cn(
                        "block px-2 py-1.5 text-center text-sm font-semibold",
                        inKindCategory === value ? "bg-primary-dark text-white" : "bg-soft text-slate",
                      )}
                    >
                      {label}
                    </span>
                  </button>
                ))}
              </div>
              <p className={cn("mt-1.5 text-xs", errors.inKindCategory ? "text-red-700" : "text-muted")}>
                {errors.inKindCategory?.message ?? t.inKindNote}
              </p>
            </fieldset>
          ) : null}

          {prefill.fundraiser ? null : (
            <Field id="donate-cause" label={t.cause}>
              <select
                {...ariaFor("donate-cause")}
                className={inputClass}
                {...register("causeId", { setValueAs: (v: string) => (v === "" || v === null ? null : Number(v)) })}
              >
                <option value="">{t.whereNeeded}</option>
                {config.causes.map((cause) => (
                  <option key={cause.id} value={cause.id}>
                    {cause.title}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <AmountPicker
            currency={currency}
            presets={currency === "NGN" ? config.presets : config.usdPresets}
            minimum={minimumAmount(currency, config.minAmount)}
            value={amount}
            error={errors.amount?.message}
            onPick={(value) => setValue("amount", value, { shouldValidate: Number.isFinite(value) })}
            inputProps={register("amount", { valueAsNumber: true })}
          />

          <Field id="donate-name" label={t.name} error={errors.name?.message} required>
            <input
              {...ariaFor("donate-name", errors.name?.message)}
              autoComplete="name"
              className={inputClass}
              {...register("name")}
            />
          </Field>
          <Field id="donate-email" label={t.email} error={errors.email?.message} required>
            <input
              {...ariaFor("donate-email", errors.email?.message)}
              type="email"
              autoComplete="email"
              className={inputClass}
              {...register("email")}
            />
          </Field>
          <Field id="donate-phone" label={t.phone} error={errors.phone?.message}>
            <input
              {...ariaFor("donate-phone", errors.phone?.message)}
              type="tel"
              autoComplete="tel"
              className={inputClass}
              {...register("phone")}
            />
          </Field>

          {methods.length > 1 ? (
            <Segmented<GatewayName>
              label={t.method}
              value={method}
              options={methods.map((option) => [option.name, t[option.name]])}
              onChange={(value) => setValue("method", value)}
            />
          ) : config.methods.length > 1 && type === "monthly" ? (
            <p className="text-xs text-muted">{t.monthlyCardOnly}</p>
          ) : null}

          <div>
            <Checkbox {...register("anonymous")}>{t.anonymous}</Checkbox>
            <Checkbox {...register("coverFee")}>{t.coverFee}</Checkbox>
            {fee > 0 ? (
              <p className="ml-8 text-xs text-muted">
                {t.feeNote(formatMoney(fee, currency), formatMoney(minor + fee, currency))}
              </p>
            ) : null}
          </div>

          <FormError message={serverError} />
          <SubmitButton
            pending={busy}
            pendingLabel={t.processing}
            label={
              <>
                {t.proceed} <ArrowRight aria-hidden="true" className="size-4" />
              </>
            }
          />
          <p className="text-center text-xs text-muted">{t.trust}</p>
        </form>
      )}
    </div>
  );
}
