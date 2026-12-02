import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { PageHero } from "@/components/layout/PageHero";
import { buildHref, Pagination } from "@/components/ui/Pagination";
import { Container } from "@/components/ui/primitives";
import { en, thematicAreaLabels } from "@/content/en";
import { getProjectLocations, getProjects } from "@/lib/data";
import { firstParam, parsePage } from "@/lib/format";

export const metadata: Metadata = {
  title: en.projects.title,
  description: en.projects.subtitle,
  alternates: { canonical: "/projects" },
};

type SearchParams = PageProps<"/projects">["searchParams"];

const selectClass =
  "min-h-11 rounded-full border border-border bg-white px-4 text-sm text-ink focus:border-primary-dark focus:ring-2 focus:ring-primary/30 focus:outline-none";

async function Filters({ status, area, location }: { status?: string; area?: string; location?: string }) {
  const locations = await getProjectLocations();
  const f = en.projects.filters;
  const hasFilters = Boolean(status || area || location);
  return (
    <form method="get" aria-label={f.label} className="mb-10 flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-xs font-bold tracking-wider text-slate uppercase">
        {f.status}
        <select name="status" defaultValue={status ?? ""} className={selectClass}>
          <option value="">{f.any}</option>
          <option value="ongoing">{f.ongoing}</option>
          <option value="completed">{f.completed}</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-bold tracking-wider text-slate uppercase">
        {f.area}
        <select name="area" defaultValue={area ?? ""} className={selectClass}>
          <option value="">{f.any}</option>
          {Object.entries(thematicAreaLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-bold tracking-wider text-slate uppercase">
        {f.location}
        <select name="location" defaultValue={location ?? ""} className={selectClass}>
          <option value="">{f.any}</option>
          {locations.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="min-h-11 rounded-full bg-primary-dark px-6 text-xs font-bold tracking-button text-white uppercase hover:brightness-95"
      >
        {f.apply}
      </button>
      {hasFilters ? (
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary-dark underline"
        >
          {f.clear}
        </Link>
      ) : null}
    </form>
  );
}

async function ProjectResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const status = firstParam(params.status);
  const area = firstParam(params.area);
  const location = firstParam(params.location);
  const result = await getProjects({ page, status, area, location });

  return (
    <>
      <Filters status={status} area={area} location={location} />
      {result.docs.length === 0 ? (
        <p className="rounded-2xl bg-white p-10 text-center">{en.projects.empty}</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.docs.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} headingLevel="h2" />
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={result.page ?? page}
        totalPages={result.totalPages}
        hrefFor={(p) => buildHref("/projects", { status, area, location, page: p })}
      />
    </>
  );
}

function ResultsSkeleton() {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="h-96 animate-pulse rounded-2xl bg-white" />
      ))}
    </ul>
  );
}

export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <>
      <PageHero eyebrow={en.projects.eyebrow} title={en.projects.title} subtitle={en.projects.subtitle} />
      <div className="bg-lavender py-16 lg:py-24">
        <Container>
          <Suspense fallback={<ResultsSkeleton />}>
            <ProjectResults searchParams={searchParams} />
          </Suspense>
        </Container>
      </div>
    </>
  );
}
