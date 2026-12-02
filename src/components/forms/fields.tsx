import type { ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";

/** Building blocks shared by every form on the site. */

export const inputClass =
  "block w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink placeholder:text-muted/70 transition focus:border-primary-dark focus:ring-2 focus:ring-primary/30 focus:outline-none aria-invalid:border-red-600";

export const labelClass = "mb-2 block text-xs font-bold tracking-wider text-slate uppercase";

/** Accessibility attributes linking an input to its error message. */
export function ariaFor(id: string, error?: string) {
  return { id, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined };
}

/** Label above, control, error message below. */
export function Field({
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
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? (
          <span aria-hidden="true" className="text-red-700">
            {" *"}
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

/** Error from the server, announced to screen readers. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
      {message}
    </p>
  );
}

export function SubmitButton({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: ReactNode;
  pendingLabel: string;
}) {
  return (
    <button type="submit" disabled={pending} className={buttonClasses({ fullWidth: true, size: "lg" })}>
      {pending ? pendingLabel : label}
    </button>
  );
}

/** Off-screen anti-spam field: people and assistive tech never see it; bots tend to fill it. */
export function Honeypot(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <input tabIndex={-1} autoComplete="off" {...props} />
    </div>
  );
}
