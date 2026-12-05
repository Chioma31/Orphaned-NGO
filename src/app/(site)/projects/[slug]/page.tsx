import { ArrowLeft, ArrowRight, Calendar, ChevronLeft, Images } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toGalleryItems } from "@/components/home/sections";
import { DonateButton } from "@/components/layout/DonateButton";
import { GalleryLightbox } from "@/components/media/GalleryLightbox";
import { MediaImage } from "@/components/media/MediaImage";
import { RichText } from "@/components/RichText";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/primitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { en } from "@/content/en";
import { getAdjacentProjects, getProjectBySlug, getProjectSlugs, getRaisedForProject, getSettings } from "@/lib/data";
import { formatMonthRange } from "@/lib/format";
import { imageSource } from "@/lib/media";
import { formatMoney, toMinor } from "@/lib/payments/money";

/** "₦1.2M raised of ₦3M" bar. Amounts in kobo. */
function GoalProgress({ raised, goal }: { raised: number; goal: number }) {
  const percent = Math.min(100, Math.round((raised / goal) * 100));
  return (
    <div className="mx-auto mt-6 max-w-md text-left">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={en.donate.raised(formatMoney(raised, "NGN"), formatMoney(goal, "NGN"))}
        className="h-3 overflow-hidden rounded-full bg-white"
      >
        <div className="h-full rounded-full bg-primary-dark" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-sm font-semibold text-slate">
        {en.donate.raised(formatMoney(raised, "NGN"), formatMoney(goal, "NGN"))}
      </p>
    </div>
  );
}

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  // Cache Components needs at least one param; on an empty database the placeholder just 404s.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  const image = imageSource(project.coverImage, "hero");
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { title: project.title, description: project.summary, images: image ? [image.src] : undefined },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [{ previous, next }, settings, raised] = await Promise.all([
    getAdjacentProjects(project),
    getSettings(),
    project.goalAmount ? getRaisedForProject(project.id) : 0,
  ]);
  const dates = formatMonthRange(project.startDate, project.endDate, en.common.present);
  const gallery = toGalleryItems([
    { image: project.coverImage, caption: project.title },
    ...(project.gallery ?? []).map((item) => ({ image: item.image, caption: item.caption })),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <MediaImage media={project.coverImage} size="hero" fill preload sizes="100vw" alt="" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-navy via-navy/85 to-navy/60" />
        <Container className="relative flex min-h-[300px] flex-col justify-end py-10">
          <Link
            href="/projects"
            className="inline-flex min-h-11 w-fit items-center gap-1 rounded-full border border-white/30 bg-white/10 px-4 text-sm font-semibold backdrop-blur-sm hover:bg-white/20"
          >
            <ChevronLeft aria-hidden="true" className="size-4" /> {en.projects.allProjects}
          </Link>
          <h1 className="mt-5 max-w-4xl font-serif text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
            {project.title}
          </h1>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
            <li className="inline-flex items-center gap-2">
              <Calendar aria-hidden="true" className="size-4" /> {dates}
            </li>
            <li className="inline-flex items-center gap-2">
              <Images aria-hidden="true" className="size-4" /> {en.projects.photos(gallery.length)}
            </li>
          </ul>
        </Container>
      </section>

      <Section>
        <div className="mx-auto max-w-3xl">
          {project.funder ? <p className="font-bold text-slate">{project.funder}</p> : null}
          <p className="mt-2 text-sm italic">
            {project.title}, {dates} · {project.location}
          </p>
          <p className="mt-6 text-lg">{project.summary}</p>
          <RichText data={project.body} className="mt-6" />
          {project.achievements ? (
            <>
              <h2 className="mt-10 font-serif text-2xl font-bold text-ink">{en.projects.achievements}</h2>
              <RichText data={project.achievements} className="mt-4" />
            </>
          ) : null}
        </div>
      </Section>

      {gallery.length > 0 ? (
        <Section tone="soft">
          <SectionHeading eyebrow={en.projects.galleryEyebrow} title={en.projects.galleryTitle} />
          <GalleryLightbox items={gallery} layout="masonry" />
        </Section>
      ) : null}

      <Section>
        <div className="mx-auto max-w-3xl rounded-3xl bg-mint p-8 text-center sm:p-12">
          <h2 className="font-serif text-2xl font-black text-ink uppercase sm:text-3xl">{en.projects.supportTitle}</h2>
          <p className="mt-4">{en.projects.supportText(settings.country)}</p>
          {project.acceptsDonations && project.goalAmount ? (
            <GoalProgress raised={raised} goal={toMinor(project.goalAmount)} />
          ) : null}
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            {project.acceptsDonations ? (
              <DonateButton label={en.donate.buttonLong} prefill={{ causeId: project.id }} />
            ) : null}
            <Button href="/projects" variant="outline">
              {en.projects.viewAll}
            </Button>
          </div>
        </div>

        <nav
          aria-label={en.projects.title}
          className="mx-auto mt-12 flex max-w-3xl flex-col justify-between gap-4 sm:flex-row"
        >
          {previous ? (
            <Link href={`/projects/${previous.slug}`} className="group flex max-w-xs items-center gap-3 text-sm">
              <ArrowLeft aria-hidden="true" className="size-4 shrink-0 text-primary-dark" />
              <span>
                <span className="block text-xs tracking-wider uppercase">{en.projects.previousProject}</span>
                <span className="font-semibold text-ink group-hover:text-primary-dark">{previous.title}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/projects/${next.slug}`}
              className="group flex max-w-xs items-center gap-3 text-right text-sm sm:ml-auto"
            >
              <span>
                <span className="block text-xs tracking-wider uppercase">{en.projects.nextProject}</span>
                <span className="font-semibold text-ink group-hover:text-primary-dark">{next.title}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary-dark" />
            </Link>
          ) : null}
        </nav>
      </Section>
    </>
  );
}
