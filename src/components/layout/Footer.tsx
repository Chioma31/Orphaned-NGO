import { Mail, MapPin, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import type { ReactNode } from "react";
import { AccentBar, Container } from "@/components/ui/primitives";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { en, legalNav, mainNav } from "@/content/en";
import { getSettings } from "@/lib/data";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

function ColumnHeading({ children }: { children: ReactNode }) {
  return <h2 className="mb-6 font-serif text-sm font-bold tracking-[0.2em] text-primary uppercase">{children}</h2>;
}

function ContactRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-1 shrink-0 text-primary [&_svg]:size-4">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

/** Digits and leading + only, for tel: links. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export async function Footer() {
  const [settings, year] = await Promise.all([getSettings(), getCurrentYear()]);
  // The footer shows the first three networks, as on the reference design.
  const socials = (settings.socials ?? []).slice(0, 3);
  return (
    <footer className="bg-navy text-slate-300">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-3 lg:py-20">
        <div className="md:col-span-2 lg:col-span-1">
          <p className="font-serif text-lg leading-snug font-black text-primary uppercase">
            <span className="block">{settings.wordmarkLine1}</span>
            <span className="block">{settings.wordmarkLine2}</span>
          </p>
          <p className="mt-2 text-sm text-primary italic">{settings.tagline}</p>
          <AccentBar className="my-5" />
          <p className="max-w-sm text-sm leading-relaxed">{settings.footerDescription}</p>
          <SocialLinks links={socials} className="mt-6" />
        </div>

        <nav aria-label={en.footer.quickAccess}>
          <ColumnHeading>{en.footer.quickAccess}</ColumnHeading>
          <ul className="space-y-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-block py-1.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <ColumnHeading>{en.footer.contact}</ColumnHeading>
          <ul className="space-y-4 text-sm leading-relaxed">
            <ContactRow icon={<MapPin aria-hidden="true" />}>
              <address className="whitespace-pre-line not-italic">{settings.address}</address>
            </ContactRow>
            <ContactRow icon={<Mail aria-hidden="true" />}>
              <a href={`mailto:${settings.email}`} className="break-all transition-colors hover:text-primary">
                {settings.email}
              </a>
            </ContactRow>
            <ContactRow icon={<Phone aria-hidden="true" />}>
              <a href={telHref(settings.phone)} className="transition-colors hover:text-primary">
                {settings.phone}
              </a>
            </ContactRow>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center gap-3 py-6 text-center text-[10px] tracking-legal text-slate-400 uppercase">
          <p>
            © {year} {settings.orgName}. {en.footer.rightsReserved}
          </p>
          <nav aria-label={en.footer.legalNavLabel}>
            <ul className="flex gap-6">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-block py-2 transition-colors hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
    </footer>
  );
}
