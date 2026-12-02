import {
  AboutPreview,
  AdvocacyCarousel,
  CoreValues,
  Documentaries,
  GalleryGrid,
  GetInvolved,
  HeadOffice,
  Hero,
  LatestPosts,
  LatestProjects,
  PartnerMarquee,
  SuccessStories,
} from "@/components/home/sections";

/** Home: the 12 sections from spec §4.1, in order. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <CoreValues />
      <AboutPreview />
      <AdvocacyCarousel />
      <LatestProjects />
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
