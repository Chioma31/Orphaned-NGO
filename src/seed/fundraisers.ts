import type { Payload } from "payload";
import { paragraph, richText } from "./lexical";

/*
 * Starter fundraisers. `photo` is a seed image key (see photos.ts) and
 * `project` an optional project title to link. `offlineRaised` and
 * `offlineDonors` are SAMPLE figures: replace them with real ones in the
 * admin before the site goes public.
 */
interface StarterFundraiser {
  title: string;
  photo: string;
  project?: string;
  summary: string;
  story: string[];
  goal: number;
  offlineRaised: number;
  offlineDonors: number;
  endDate?: string;
  status?: "active" | "ended";
}

export const starterFundraisers: StarterFundraiser[] = [
  {
    title: "A Hot Meal for Every Child This Christmas",
    photo: "Community protection meeting",
    project: "Safe Haven Children's Home",
    summary:
      "Too many of the children in our care still go to bed hungry. $25 gives one child a full, hot meal every day for a week.",
    story: [
      "Every evening, children line up with their bowls and wait. Some of them have not eaten since the morning. For a child who has lost their parents, a warm meal is often the only moment in the day when they feel looked after.",
      "This Christmas we want every child in our homes and outreach centres to have a hot meal every single day: rice, beans, vegetables and, on Christmas Day, a celebration meal shared together.",
      "$25 feeds one child for a week. $100 feeds a child for a month. Whatever you can give, a child will feel it tonight.",
    ],
    goal: 15000,
    offlineRaised: 9240,
    offlineDonors: 187,
    endDate: "2026-12-31",
  },
  {
    title: "Warm Clothes Before the Cold Nights",
    photo: "Skills training class",
    summary:
      "Harmattan nights are cold, and many of our children own just one set of clothes. Help us give each child a warm outfit, a blanket and shoes.",
    story: [
      "When the dry, dusty Harmattan winds arrive, the nights turn cold. Many of the children we care for arrived with nothing but what they were wearing, and some still have only one set of clothes.",
      "We want to give every child a warm jumper, trousers, a blanket and a pair of shoes, so they can sleep warm and walk to school with dignity.",
      "$50 clothes one child from head to toe. $200 clothes four brothers and sisters.",
    ],
    goal: 8000,
    offlineRaised: 5110,
    offlineDonors: 96,
    endDate: "2027-01-31",
  },
  {
    title: "Back to School: Books, Uniforms and Fees",
    photo: "Early learning centre",
    project: "Early Learning for Orphans",
    summary:
      "An orphan without school fees is a child without a future. Help us keep 200 children in the classroom this term.",
    story: [
      "For a child who has lost everything, the classroom is a safe place, a routine and a reason to hope. But each term, children in our care risk being sent home because their fees, books or uniforms are not paid for.",
      "This fundraiser covers school fees, a uniform, a school bag and exercise books for 200 children for the coming term.",
      "$100 keeps one child in school for a whole term. $300 covers a child for a full school year.",
    ],
    goal: 20000,
    offlineRaised: 6850,
    offlineDonors: 74,
    endDate: "2027-02-28",
  },
  {
    title: "Medicine and Check-ups for Children in the Camps",
    photo: "Displaced Families Relief",
    project: "Displaced Families Relief",
    summary:
      "In the camps, a simple fever can become deadly. Your gift pays for check-ups, malaria treatment and clean water for displaced children.",
    story: [
      "Families who fled their homes now live in crowded camps with little clean water and no clinic nearby. Malaria, diarrhoea and chest infections spread fast, and children are always the first to fall sick.",
      "Our health team visits the camps every week with medicines, mosquito nets and water purification tablets, and refers serious cases to hospital.",
      "$50 treats a child for malaria. $300 runs a full health day for an entire camp.",
    ],
    goal: 12000,
    offlineRaised: 7420,
    offlineDonors: 121,
    endDate: "2027-01-15",
  },
  {
    title: "A Safe Bed for Every Child Who Has Nowhere to Go",
    photo: "Opening Our New Survivor Shelter",
    summary:
      "Some children come to us after escaping abuse, with nowhere safe to sleep. Help us furnish 30 new beds at our shelter.",
    story: [
      "Some of the children who come to us have run away from abuse or have been left alone with no one to care for them. The first thing they need is a safe place to sleep, behind a locked door, with an adult who will protect them.",
      "Our shelter is full. This fundraiser furnishes 30 new beds with mattresses, bedding and a locker for each child, and pays for a night carer.",
      "$200 gives one child a safe bed of their own. $500 pays for a night carer for a month.",
    ],
    goal: 25000,
    offlineRaised: 3900,
    offlineDonors: 52,
    endDate: "2027-03-31",
  },
  {
    title: "Emergency Relief After the Floods",
    photo: "Shelter Repairs for Displaced Families",
    summary:
      "When the floods destroyed hundreds of homes, you helped us bring food, mats and shelter to families who lost everything.",
    story: [
      "When the floods came, hundreds of families lost their homes in a single night. Thanks to you, we reached them within days with food parcels, sleeping mats, mosquito nets and materials to repair their shelters.",
      "This fundraiser has closed. Thank you to everyone who gave.",
    ],
    goal: 10000,
    offlineRaised: 10450,
    offlineDonors: 230,
    status: "ended",
  },
];

/**
 * Create any starter fundraiser whose slug is not taken yet, so it is safe to
 * run on a database that already has content. `imageFor` returns a media id.
 */
export async function seedFundraisers(
  payload: Payload,
  imageFor: (photoKey: string) => Promise<number>,
  context: Record<string, unknown>,
) {
  let created = 0;
  for (const [i, f] of starterFundraisers.entries()) {
    const slug = f.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const { totalDocs } = await payload.count({
      collection: "fundraisers",
      where: { slug: { equals: slug } },
      overrideAccess: true,
    });
    if (totalDocs > 0) continue;

    const project = f.project
      ? (
          await payload.find({
            collection: "projects",
            where: { title: { equals: f.project } },
            limit: 1,
            depth: 0,
            overrideAccess: true,
          })
        ).docs[0]
      : undefined;

    await payload.create({
      collection: "fundraisers",
      data: {
        title: f.title,
        slug,
        coverImage: await imageFor(f.photo),
        summary: f.summary,
        story: richText(...f.story.map(paragraph)),
        goalAmount: f.goal,
        offlineRaised: f.offlineRaised,
        offlineDonors: f.offlineDonors,
        project: project?.id,
        status: f.status ?? "active",
        endDate: f.endDate ? new Date(`${f.endDate}T00:00:00Z`).toISOString() : undefined,
        sortOrder: i,
      },
      overrideAccess: true,
      context,
    });
    created += 1;
  }
  return created;
}
