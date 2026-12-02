import { siFacebook, siInstagram, siTiktok, siX, siYoutube, type SimpleIcon } from "simple-icons";
import { en, socialLabels } from "@/content/en";
import type { SocialNetwork } from "@/content/site";
import { cn } from "@/lib/utils";

const icons: Record<SocialNetwork, SimpleIcon> = {
  facebook: siFacebook,
  x: siX,
  instagram: siInstagram,
  youtube: siYoutube,
  tiktok: siTiktok,
};

export interface SocialLinkItem {
  network: SocialNetwork;
  url: string;
}

export function SocialIcon({ network, className }: { network: SocialNetwork; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cn("size-4 fill-current", className)}>
      <path d={icons[network].path} />
    </svg>
  );
}

const variants = {
  /** Circular white outline, for the navy footer. */
  outline: "border border-white/30 text-white hover:border-primary hover:bg-primary-dark",
  /** Solid dark-teal circle, for the contact page. */
  solid: "bg-heading-teal text-white hover:bg-primary-dark",
} as const;

export function SocialLinks({
  links,
  variant = "outline",
  className,
}: {
  links: readonly SocialLinkItem[];
  variant?: keyof typeof variants;
  className?: string;
}) {
  if (links.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-3", className)}>
      {links.map((link) => (
        <li key={link.network}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${en.social.followUs} ${socialLabels[link.network] ?? link.network}`}
            className={cn("grid size-11 place-items-center rounded-full transition-colors", variants[variant])}
          >
            <SocialIcon network={link.network} />
          </a>
        </li>
      ))}
    </ul>
  );
}
