"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useId, useState, type ReactNode } from "react";
import { useDialog } from "@/components/ui/useDialog";
import { en, type NavItem } from "@/content/en";
import { cn, isActivePath } from "@/lib/utils";

/**
 * Hamburger button + full-height slide-in drawer, shown below the `xl` breakpoint.
 * Closes on Esc / overlay click / link click; see useDialog for focus and scroll handling.
 */
export function MobileNav({ items, donateSlot }: { items: readonly NavItem[]; donateSlot: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const drawerRef = useDialog(open, close);
  const pathname = usePathname();
  const drawerId = useId();

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label={en.header.openMenu}
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen(true)}
        className="group grid size-10 place-items-center rounded-full transition-colors hover:bg-mint"
      >
        <span aria-hidden="true" className="flex w-5 flex-col items-end gap-[3px]">
          <span className="h-0.5 w-5 rounded-full bg-slate transition-all duration-300 group-hover:bg-primary-dark" />
          <span className="h-0.5 w-3.5 rounded-full bg-primary-dark transition-all duration-300 group-hover:w-5" />
          <span className="h-0.5 w-4 rounded-full bg-slate transition-all duration-300 group-hover:w-5 group-hover:bg-primary-dark" />
        </span>
      </button>

      <div
        aria-hidden="true"
        onClick={close}
        className={cn(
          "fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <div
        ref={drawerRef}
        id={drawerId}
        role="dialog"
        aria-modal="true"
        aria-label={en.header.mobileNavLabel}
        inert={!open}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col bg-white shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex justify-end p-4">
          <button
            type="button"
            aria-label={en.header.closeMenu}
            onClick={close}
            className="grid size-11 place-items-center rounded-full text-slate transition-colors hover:bg-soft"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
        </div>

        <nav aria-label={en.header.mobileNavLabel} className="flex-1 overflow-y-auto px-6">
          <ul className="divide-y divide-border">
            {items.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block py-4 text-xs font-semibold tracking-nav uppercase transition-colors",
                      active ? "text-primary-dark" : "text-slate hover:text-primary-dark",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-6" onClick={close}>
          {donateSlot}
        </div>
      </div>
    </div>
  );
}
