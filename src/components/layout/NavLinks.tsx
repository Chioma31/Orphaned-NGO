"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/en";
import { cn, isActivePath } from "@/lib/utils";

/** Desktop navigation links with a teal underline on the active page. */
export function NavLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-6 2xl:gap-8">
      {items.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative inline-block py-3 text-[11px] font-semibold tracking-nav uppercase transition-colors 2xl:text-xs",
                "after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:rounded-full after:bg-primary after:transition-transform",
                active ? "text-primary-dark after:scale-x-100" : "text-muted after:scale-x-0 hover:text-primary-dark",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
