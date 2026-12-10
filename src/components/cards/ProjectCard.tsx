import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { DonateButton } from "@/components/layout/DonateButton";
import { MediaImage } from "@/components/media/MediaImage";
import { GoalBar } from "@/components/ui/GoalBar";
import { cardClass } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { formatMonthRange } from "@/lib/format";
import { toMinor } from "@/lib/payments/money";
import { cn } from "@/lib/utils";
import type { Project } from "@/payload-types";

/**
 * Project card: text on top, cover image at the bottom. The whole card is one link;
 * a project that takes donations also gets a progress bar and a Donate button.
 * `raised` is in kobo.
 */
export function ProjectCard({
  project,
  headingLevel = "h3",
  raised = 0,
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
  raised?: number;
}) {
  const Heading = headingLevel;
  const photos = (project.gallery?.length ?? 0) + 1;
  const href = `/projects/${project.slug}`;
  return (
    <article data-reveal-item="" className={cn(cardClass, "group relative flex h-full flex-col")}>
      <div className="flex flex-1 flex-col p-6">
        <Heading className="font-serif text-xl leading-snug font-semibold text-heading-teal">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {project.title}
          </Link>
        </Heading>
        {project.funder ? <p className="mt-2 text-sm font-bold text-muted">{project.funder}</p> : null}
        <p className="mt-3 line-clamp-2 text-sm text-muted italic">{project.summary}</p>
        <p className="mt-3 text-xs text-muted">
          {formatMonthRange(project.startDate, project.endDate, en.common.present)} · {project.location}
        </p>
        <p className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-ink group-hover:text-primary-dark">
          {en.projects.viewGallery} <ChevronRight aria-hidden="true" className="size-4" />
        </p>
        {project.acceptsDonations ? (
          <div className="relative z-10 mt-4 space-y-3">
            {project.goalAmount ? <GoalBar raised={raised} goal={toMinor(project.goalAmount)} currency="NGN" /> : null}
            <DonateButton label={en.donate.button} prefill={{ causeId: project.id }} size="sm" fullWidth />
          </div>
        ) : null}
      </div>
      <div className="relative h-48 bg-soft">
        <MediaImage
          media={project.coverImage}
          size="card"
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        {photos > 1 ? (
          <span className="absolute top-3 right-3 rounded-full bg-navy/80 px-3 py-1 text-xs font-semibold text-white">
            {en.projects.morePhotos(photos - 1)}
          </span>
        ) : null}
      </div>
    </article>
  );
}
