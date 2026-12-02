import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/media/MediaImage";
import { Chip } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { formatDate } from "@/lib/format";
import type { Post } from "@/payload-types";

export function BlogCard({ post, headingLevel = "h3" }: { post: Post; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const category = typeof post.category === "object" ? post.category : null;
  const href = `/blog/${post.slug}`;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow duration-300 focus-within:shadow-xl hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-soft">
        <MediaImage
          media={post.coverImage}
          size="card"
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-3">
          {category ? <Chip>{category.name}</Chip> : null}
          <time dateTime={post.publishedAt} className="text-xs text-muted">
            {formatDate(post.publishedAt)}
          </time>
        </div>
        <Heading className="mt-4 line-clamp-2 font-serif text-lg leading-snug font-bold text-ink uppercase">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {post.title}
          </Link>
        </Heading>
        <p className="mt-3 line-clamp-2 text-sm text-muted">{post.excerpt}</p>
        <p className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-primary-dark">
          {en.common.readMore} <ChevronRight aria-hidden="true" className="size-4" />
        </p>
      </div>
    </article>
  );
}
