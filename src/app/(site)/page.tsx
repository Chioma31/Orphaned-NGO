import {
  AboutPreview,
  AdvocacyCarousel,
  CoreValues,
  Documentaries,
  FeaturedFundraisers,
  GalleryGrid,
  GetInvolved,
  HeadOffice,
  Hero,
  LatestPosts,
  LatestProjects,
  PartnerMarquee,
  SuccessStories,
} from "@/components/home/sections";
import { JsonLd } from "@/components/JsonLd";
import { getSettings } from "@/lib/data";
import { organizationSchema } from "@/lib/seo";

/** Home: the 12 sections from spec §4.1, in order. */
export default async function HomePage() {
  const settings = await getSettings();
  return (
    <>
      <JsonLd data={organizationSchema(settings)} />
      <Hero />
      <CoreValues />
      <AboutPreview />
      <AdvocacyCarousel />
      <LatestProjects />
      <FeaturedFundraisers />
      <SuccessStories />
      <LatestPosts />
      <Documentaries />
      <GalleryGrid />
      <PartnerMarquee />
      <HeadOffice />
      <GetInvolved />
    </>
  );
}
