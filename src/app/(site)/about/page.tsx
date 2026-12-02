import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { MediaImage } from "@/components/media/MediaImage";
import { RichText } from "@/components/RichText";
import { LeadQuote, Section } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { getAboutPage, getList } from "@/lib/data";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/payload-types";

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAboutPage();
  return { title: en.about.title, description: about.lead, alternates: { canonical: "/about" } };
}

function TeamGrid({ title, members }: { title: string; members: TeamMember[] }) {
  if (members.length === 0) return null;
  return (
    <div className="mt-16">
      <h2 className="font-serif text-2xl font-black text-ink uppercase">{title}</h2>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {members.map((member) => (
          <li key={member.id} className="overflow-hidden rounded-2xl border border-border bg-white">
            <div className="relative aspect-square bg-soft">
              <MediaImage media={member.photo} size="card" fill sizes="(min-width: 1024px) 25vw, 50vw" />
            </div>
            <div className="p-5">
              <p className="font-serif font-bold text-ink">{member.name}</p>
              <p className="mt-1 text-sm">{member.role}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function AboutPage() {
  const [about, values, team] = await Promise.all([getAboutPage(), getList("core-values"), getList("team-members")]);
  const vmg = [
    {
      title: en.about.vision,
      text: about.vision,
      card: "bg-primary-dark text-white",
      heading: "text-white",
      body: "text-white/90",
    },
    { title: en.about.mission, text: about.mission, card: "bg-navy", heading: "text-primary", body: "text-slate-300" },
    {
      title: en.about.goal,
      text: about.goal,
      card: "border border-border bg-soft",
      heading: "text-primary-dark",
      body: "",
    },
  ];

  return (
    <>
      <PageHero eyebrow={en.about.eyebrow} title={en.about.title} variant="bold" />

      <Section>
        <div className="mx-auto max-w-4xl">
          <LeadQuote>{about.lead}</LeadQuote>
          <RichText data={about.body} className="mt-8" />
          {about.closingStatement ? (
            <p className="mt-8 text-lg font-bold text-slate italic">{about.closingStatement}</p>
          ) : null}
        </div>

        <ul className="mt-16 grid gap-6 md:grid-cols-3">
          {vmg.map((item) => (
            <li key={item.title} className={cn("rounded-3xl p-8 sm:p-10", item.card)}>
              <h2 className={cn("font-serif text-2xl font-black uppercase", item.heading)}>{item.title}</h2>
              <p className={cn("mt-4 leading-relaxed", item.body)}>{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {values.length > 0 ? (
        <Section tone="soft">
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="font-serif text-3xl font-black tracking-tight text-ink uppercase sm:text-4xl">
                {en.about.coreValues}
              </h2>
              <p className="mt-4">{en.about.coreValuesIntro}</p>
            </div>
            <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {values.map((value, i) => (
                <li
                  key={value.id}
                  className={cn(
                    "rounded-2xl border border-border bg-white p-6",
                    // Last card in an odd-sized second row spans the remaining columns.
                    i === values.length - 1 && values.length % 3 === 2 && "lg:col-span-2",
                  )}
                >
                  <h3 className="font-serif font-black text-primary-dark uppercase">
                    {i + 1}. {value.title}
                  </h3>
                  <p className="mt-3 text-sm">{value.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </Section>
      ) : null}

      {team.length > 0 ? (
        <Section>
          <TeamGrid title={en.about.team} members={team.filter((m) => m.group === "staff")} />
          <TeamGrid title={en.about.board} members={team.filter((m) => m.group === "board")} />
        </Section>
      ) : null}
    </>
  );
}
