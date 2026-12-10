import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { PageHero } from "@/components/layout/PageHero";
import { buildHref, Pagination } from "@/components/ui/Pagination";
import { Container } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { THEMATIC_AREAS } from "@/content/options";
import { getProjectLocations, getProjects, getRaisedByProject } from "@/lib/data";
import { firstParam, parsePage } from "@/lib/format";

export const metadata: Metadata = {
  title: en.projects.title,
  description: en.projects.subtitle,
  alternates: { canonical: "/projects" },
};

/**
 * Results read ?page= and the filters inside Suspense (Cache Components
 * requires it). The fallback is the same component without query params: the
 * default first page of cards, so the prerendered HTML already shows real
 * projects. The filter form appears only in the final render, so there is
 * never a second copy for a visitor to change while the page streams.
 */
type SearchParams = PageProps<"/projects">["searchParams"] | undefined;

/** Labelled dropdown whose first option ("All") clears the filter. */
function FilterSelect({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value?: string;
  options: [value: string, label: string][];
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-bold tracking-wider text-slate uppercase">
      {label}
      <select
        name={name}
        defaultValue={value ?? ""}
        className="min-h-11 rounded-full border border-border bg-white px-4 text-sm text-ink normal-case focus:border-primary-dark focus:ring-2 focus:ring-primary/30 focus:outline-none"
      >
        <option value="">{en.projects.filters.any}</option>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

async function Filters({ status, area, location }: { status?: string; area?: string; location?: string }) {
  const locations = await getProjectLocations();
  const f = en.projects.filters;
  const hasFilters = Boolean(status || area || location);
  return (
    <form method="get" aria-label={f.label} className="mb-10 flex flex-wrap items-end gap-3">
      <FilterSelect
        name="status"
        label={f.status}
        value={status}
        options={[
          ["ongoing", f.ongoing],
          ["completed", f.completed],
        ]}
      />
      <FilterSelect name="area" label={f.area} value={area} options={Object.entries(THEMATIC_AREAS)} />
      <FilterSelect
        name="location"
        label={f.location}
        value={location}
        options={locations.map((name) => [name, name])}
      />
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

async function ProjectResults({ searchParams }: { searchParams?: SearchParams }) {
  const params = (await searchParams) ?? {};
  const page = parsePage(params.page);
  const status = firstParam(params.status);
  const area = firstParam(params.area);
  const location = firstParam(params.location);
  const result = await getProjects({ page, status, area, location });
  const raised = await getRaisedByProject(result.docs.filter((p) => p.acceptsDonations).map((p) => p.id));
  const isFallback = searchParams === undefined;

  return (
    <>
      {isFallback ? null : <Filters status={status} area={area} location={location} />}
      {result.docs.length === 0 ? (
        <p className="rounded-2xl bg-white p-10 text-center">{en.projects.empty}</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.docs.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} headingLevel="h2" raised={raised[project.id]} />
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

export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <>
      <PageHero eyebrow={en.projects.eyebrow} title={en.projects.title} subtitle={en.projects.subtitle} />
      <div className="bg-lavender py-16 lg:py-24">
        <Container>
          <Suspense fallback={<ProjectResults />}>
            <ProjectResults searchParams={searchParams} />
          </Suspense>
        </Container>
      </div>
    </>
  );
}
