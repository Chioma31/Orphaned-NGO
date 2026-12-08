import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold uppercase tracking-button transition duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";

const variants = {
  /** Teal fill: donate buttons and main calls to action. */
  primary: "bg-primary-dark text-white shadow-lg shadow-primary-dark/30 hover:-translate-y-px hover:brightness-95",
  /** Warm orange fill: the "Give now" button, so it stands out from teal. */
  give: "bg-give text-white shadow-lg shadow-give/30 hover:-translate-y-px hover:brightness-110",
  /** Translucent fill for dark backgrounds (hero, navy sections). */
  dark: "border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
  /** White outline for navy backgrounds. */
  "outline-light": "border-2 border-white text-white hover:bg-white hover:text-navy",
  /** Teal outline for light backgrounds. */
  outline: "border-2 border-primary-dark text-primary-dark hover:bg-primary-dark hover:text-white",
  /** White fill for teal cards (e.g. "View all locations"). */
  white: "bg-white text-primary-dark shadow-lg hover:-translate-y-px hover:shadow-xl",
  /** Small sentence-case pill: pagination, "All projects". */
  pill: "border border-primary bg-white font-semibold normal-case tracking-normal text-primary-dark hover:bg-primary/10",
} as const;

const sizes = {
  sm: "min-h-11 px-5 py-2 text-sm",
  md: "min-h-11 px-7 py-3 text-xs",
  lg: "min-h-12 px-8 py-4 text-sm",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: StyleProps = {}): string {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
}

type CommonProps = StyleProps & { children: ReactNode };
type LinkButtonProps = CommonProps & { href: string } & Omit<ComponentProps<typeof Link>, keyof CommonProps | "href">;
type NativeButtonProps = CommonProps & { href?: never } & Omit<ComponentProps<"button">, keyof CommonProps>;
export type ButtonProps = LinkButtonProps | NativeButtonProps;

function isLinkProps(props: ButtonProps): props is LinkButtonProps {
  return typeof props.href === "string";
}

/** Pill button. Renders a Next.js `Link` when given `href`, otherwise a `<button>`. */
export function Button(props: ButtonProps) {
  if (isLinkProps(props)) {
    const { variant, size, fullWidth, className, ...linkProps } = props;
    return <Link className={buttonClasses({ variant, size, fullWidth, className })} {...linkProps} />;
  }
  const { variant, size, fullWidth, className, type = "button", ...buttonProps } = props;
  return <button type={type} className={buttonClasses({ variant, size, fullWidth, className })} {...buttonProps} />;
}
