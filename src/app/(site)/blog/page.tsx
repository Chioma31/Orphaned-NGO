import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BlogCard } from "@/components/cards/BlogCard";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { PageHero } from "@/components/layout/PageHero";
import { buildHref, Pagination } from "@/components/ui/Pagination";
import { Container } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { getCategoriesWithCounts, getPosts } from "@/lib/data";
import { firstParam, parsePage } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: en.blog.title,
  description: en.blog.subtitle,
  alternates: { canonical: "/blog" },
};

type SearchParams = PageProps<"/blog">["searchParams"];

async function Posts({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const category = firstParam(params.category);
  const result = await getPosts({ page, category });
  if (result.docs.length === 0) return <p className="rounded-2xl bg-soft p-10 text-center">{en.blog.empty}</p>;
  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2">
        {result.docs.map((post) => (
          <li key={post.id}>
            <BlogCard post={post} headingLevel="h2" />
          </li>
        ))}
      </ul>
      <Pagination
        page={result.page ?? page}
        totalPages={result.totalPages}
        hrefFor={(p) => buildHref("/blog", { category, page: p })}
      />
    </>
  );
}

async function Categories({ searchParams }: { searchParams: SearchParams }) {
  const active = firstParam((await searchParams).category);
  const { total, categories } = await getCategoriesWithCounts();
  const items = [{ name: en.blog.allPosts, slug: "", count: total }, ...categories];
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive = (active ?? "") === item.slug;
        return (
          <li key={item.slug || "all"}>
            <Link
              href={buildHref("/blog", { category: item.slug })}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center justify-between rounded-lg px-3 text-sm transition-colors hover:bg-soft",
                isActive ? "font-bold text-ink" : "text-muted",
              )}
            >
              {item.name}
              <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs">{item.count}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

async function SubscribeNotice({ searchParams }: { searchParams: SearchParams }) {
  const subscribed = firstParam((await searchParams).subscribed);
  if (!subscribed) return null;
  return (
    <p role="status" className="mb-4 rounded-xl bg-white/10 p-4 text-sm text-white">
      {subscribed === "1" ? en.blog.newsletter.confirmed : en.blog.newsletter.invalidLink}
    </p>
  );
}

export default function BlogPage({ searchParams }: PageProps<"/blog">) {
  return (
    <>
      <PageHero eyebrow={en.blog.eyebrow} title={en.blog.title} subtitle={en.blog.subtitle} />
      <div className="py-16 lg:py-24">
        <Container className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <Suspense
              fallback={
                <ul className="grid gap-6 sm:grid-cols-2" aria-hidden="true">
                  {Array.from({ length: 4 }, (_, i) => (
                    <li key={i} className="h-96 animate-pulse rounded-2xl bg-soft" />
                  ))}
                </ul>
              }
            >
              <Posts searchParams={searchParams} />
            </Suspense>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <section className="rounded-2xl border border-border bg-white p-6">
              <h2 className="mb-4 font-serif text-lg font-bold text-ink">{en.blog.categories}</h2>
              <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-soft" />}>
                <Categories searchParams={searchParams} />
              </Suspense>
            </section>
            <section className="rounded-2xl bg-primary-dark p-6 text-white">
              <h2 className="font-serif text-lg font-bold">{en.blog.newsletter.title}</h2>
              <p className="mt-2 mb-5 text-sm text-white/90">{en.blog.newsletter.text}</p>
              <Suspense fallback={null}>
                <SubscribeNotice searchParams={searchParams} />
              </Suspense>
              <NewsletterForm />
            </section>
          </aside>
        </Container>
      </div>
    </>
  );
}
