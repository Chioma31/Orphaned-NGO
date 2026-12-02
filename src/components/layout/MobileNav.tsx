"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { en, type NavItem } from "@/content/en";
import { cn, isActivePath } from "@/lib/utils";

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Hamburger button + full-height slide-in drawer, shown below the `xl` breakpoint.
 * Locks page scroll while open, closes on Esc / overlay click / link click,
 * keeps keyboard focus inside the drawer and returns it to the button on close.
 */
export function MobileNav({ items, donateSlot }: { items: readonly NavItem[]; donateSlot: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const drawerId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  return (
    <div className="xl:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-label={en.header.openMenu}
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full text-slate transition-colors hover:bg-soft"
      >
        <Menu aria-hidden="true" className="size-6" />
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
            ref={closeRef}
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
                    onClick={() => setOpen(false)}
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

        <div className="p-6" onClick={() => setOpen(false)}>
          {donateSlot}
        </div>
      </div>
    </div>
  );
}
