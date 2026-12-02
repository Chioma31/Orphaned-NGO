import { env } from "@/env";
import type { Post, Setting } from "@/payload-types";
import { imageSource } from "./media";

const absolute = (path: string) => new URL(path, env.NEXT_PUBLIC_SITE_URL).toString();

/** schema.org NGO with a DonateAction (home page). */
export function organizationSchema(settings: Setting) {
  const logo = imageSource(settings.logo);
  return {
    "@type": "NGO",
    name: settings.orgName,
    alternateName: settings.shortName,
    slogan: settings.tagline,
    description: settings.heroSubtitle,
    url: absolute("/"),
    logo: logo ? absolute(logo.src) : undefined,
    email: settings.email,
    telephone: settings.phone,
    foundingDate: String(settings.foundedYear),
    address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: settings.country },
    sameAs: settings.socials?.map((social) => social.url),
    potentialAction: {
      "@type": "DonateAction",
      target: absolute("/donate"),
      recipient: { "@type": "NGO", name: settings.orgName },
    },
  };
}

/** schema.org Article (blog posts). */
export function articleSchema(post: Post, orgName: string) {
  const image = imageSource(post.coverImage, "hero");
  return {
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: image ? [absolute(image.src)] : undefined,
    author: { "@type": "Organization", name: post.authorName || orgName },
    publisher: { "@type": "Organization", name: orgName },
    mainEntityOfPage: absolute(`/blog/${post.slug}`),
  };
}
