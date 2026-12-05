import { ChevronLeft } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogCard } from "@/components/cards/BlogCard";
import { Carousel } from "@/components/media/Carousel";
import { MediaImage } from "@/components/media/MediaImage";
import { RichText } from "@/components/RichText";
import { ShareButtons } from "@/components/ShareButtons";
import { Chip, Container, Section } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { env } from "@/env";
import { getPostBySlug, getPostSlugs, getRelatedPosts, getSettings } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { imageSource } from "@/lib/media";
import { articleSchema } from "@/lib/seo";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  // Cache Components needs at least one param; on an empty database the placeholder just 404s.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const title = post.seo?.title || post.title;
  const description = post.seo?.description || post.excerpt;
  const image = imageSource(post.coverImage, "hero");
  const images = image ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: "article", title, description, publishedTime: post.publishedAt, images },
    twitter: { card: "summary_large_image", title, description, images: image ? [image.src] : undefined },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const category = typeof post.category === "object" ? post.category : null;
  const [related, settings] = await Promise.all([category ? getRelatedPosts(category.id, post.id) : [], getSettings()]);
  const slides = post.gallery?.length ? post.gallery : [{ image: post.coverImage, caption: null, id: "cover" }];

  return (
    <>
      <JsonLd data={articleSchema(post, settings.orgName)} />
      <Section>
        <article className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {category ? (
              <Link href={`/blog?category=${category.slug}`}>
                <Chip>{category.name}</Chip>
              </Link>
            ) : null}
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            {post.authorName ? (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {en.blog.by} {post.authorName}
                </span>
              </>
            ) : null}
          </div>
          <h1 className="mt-5 font-serif text-3xl leading-tight font-black text-ink uppercase sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>
          <p className="mt-6 border-l-[3px] border-border pl-5 text-lg italic">{post.excerpt}</p>

          <Carousel label={post.title} slideClassName="basis-full" counter className="mt-10">
            {slides.map((slide, i) => (
              <figure key={slide.id ?? i}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-soft">
                  <MediaImage
                    media={slide.image}
                    size="hero"
                    fill
                    preload={i === 0}
                    sizes="(min-width: 768px) 768px, 100vw"
                  />
                </div>
                {slide.caption ? <figcaption className="mt-2 text-center text-sm">{slide.caption}</figcaption> : null}
              </figure>
            ))}
          </Carousel>

          <RichText data={post.body} className="mt-10 lg:prose-lg" />

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-serif text-lg font-bold text-ink">{en.blog.share}</h2>
            <ShareButtons url={`${env.NEXT_PUBLIC_SITE_URL}/blog/${slug}`} title={post.title} />
          </section>

          <Link
            href="/blog"
            className="mt-10 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-dark hover:underline"
          >
            <ChevronLeft aria-hidden="true" className="size-4" /> {en.blog.back}
          </Link>
        </article>
      </Section>

      {related.length > 0 ? (
        <section className="bg-mint py-16 lg:py-24">
          <Container>
            <h2 className="mb-10 font-serif text-2xl font-black text-ink uppercase sm:text-3xl">{en.blog.related}</h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <BlogCard post={item} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
    </>
  );
}
