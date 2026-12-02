import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { telHref } from "@/components/layout/Footer";
import { PageHero } from "@/components/layout/PageHero";
import { Chip, Container, IconTile, Section } from "@/components/ui/primitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { en } from "@/content/en";
import { getList, getSettings } from "@/lib/data";
import { firstParam } from "@/lib/format";
import { isContactSubject } from "@/lib/validation/contact";

export const metadata: Metadata = {
  title: en.contact.title,
  description: en.contact.subtitle,
  alternates: { canonical: "/contact" },
};

/** Reads ?subject= so links like "Contact us to partner" pre-select the subject. */
async function ContactFormWithSubject({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const subject = firstParam((await searchParams).subject);
  return <ContactForm defaultSubject={isContactSubject(subject) ? subject : "general"} />;
}

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <IconTile>{icon}</IconTile>
      <div>
        <p className="text-xs font-bold tracking-wider text-slate uppercase">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </li>
  );
}

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const [settings, locations] = await Promise.all([getSettings(), getList("locations")]);

  return (
    <>
      <PageHero eyebrow={en.contact.eyebrow} title={en.contact.title} subtitle={en.contact.subtitle} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[3fr_2fr]">
          <div className="rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-10">
            <h2 className="mb-8 font-serif text-2xl font-bold text-ink">{en.contact.formTitle}</h2>
            <Suspense fallback={<ContactForm />}>
              <ContactFormWithSubject searchParams={searchParams} />
            </Suspense>
          </div>

          <div>
            <h2 className="mb-8 font-serif text-2xl font-bold text-ink">{en.contact.getInTouch}</h2>
            <ul className="space-y-6">
              <InfoRow icon={<MapPin aria-hidden="true" />} label={en.contact.address}>
                <address className="whitespace-pre-line not-italic">{settings.address}</address>
              </InfoRow>
              <InfoRow icon={<Mail aria-hidden="true" />} label={en.contact.email}>
                <a href={`mailto:${settings.email}`} className="break-all text-primary-dark hover:underline">
                  {settings.email}
                </a>
              </InfoRow>
              <InfoRow icon={<Phone aria-hidden="true" />} label={en.contact.phone}>
                <a href={telHref(settings.phone)} className="text-primary-dark hover:underline">
                  {settings.phone}
                </a>
              </InfoRow>
            </ul>

            {settings.socials?.length ? (
              <div className="mt-10">
                <h3 className="mb-4 text-xs font-bold tracking-wider text-slate uppercase">{en.contact.followUs}</h3>
                <SocialLinks links={settings.socials} variant="solid" />
              </div>
            ) : null}

            {settings.officeHours?.length ? (
              <div className="mt-10 rounded-2xl bg-soft p-6">
                <h3 className="flex items-center gap-2 font-serif font-bold text-ink">
                  <Clock aria-hidden="true" className="size-5 text-primary-dark" /> {en.contact.officeHours}
                </h3>
                <dl className="mt-4 space-y-2 text-sm">
                  {settings.officeHours.map((row) => (
                    <div key={row.id ?? row.days} className="flex justify-between gap-4">
                      <dt>{row.days}</dt>
                      <dd className="font-semibold text-slate">{row.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </div>
      </Section>

      {locations.length > 0 ? (
        <section id="locations" className="scroll-mt-28 bg-soft py-16 lg:py-24">
          <Container>
            <SectionHeading eyebrow={en.contact.locationsEyebrow} title={en.contact.locationsTitle} />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {locations.map((location) => (
                <li key={location.id} className="flex flex-col rounded-2xl border border-border bg-white p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg font-bold text-heading-teal">{location.name}</h3>
                    {location.isHq ? <Chip>{en.contact.headOffice}</Chip> : null}
                  </div>
                  <address className="mt-3 text-sm whitespace-pre-line not-italic">{location.address}</address>
                  {location.phone ? (
                    <a href={telHref(location.phone)} className="mt-2 text-sm font-semibold text-slate hover:underline">
                      {location.phone}
                    </a>
                  ) : null}
                  {location.mapUrl ? (
                    <a
                      href={location.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 text-sm font-semibold text-primary-dark hover:underline"
                    >
                      <Navigation aria-hidden="true" className="size-4" /> {en.contact.directions}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
    </>
  );
}
