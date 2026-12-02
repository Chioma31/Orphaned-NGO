/*
 * Demo content for `pnpm seed`. All names, numbers, people and organisations
 * are fictional. Replace through the admin panel before launch.
 */

export type ThematicArea = "gbv" | "education" | "health" | "economic-empowerment" | "crisis-response" | "advocacy";

export interface SeedProject {
  title: string;
  funder: string;
  location: string;
  start: string; // YYYY-MM
  end?: string; // omitted = ongoing
  area: ThematicArea;
  summary: string;
  achievements: string[];
  featured?: boolean;
  goal?: number;
  photos?: number;
}

const p = (
  title: string,
  area: ThematicArea,
  location: string,
  start: string,
  end: string | undefined,
  summary: string,
  achievements: string[],
  extra: Partial<SeedProject> = {},
): SeedProject => ({ title, area, location, start, end, summary, achievements, funder: "Demo Partner Fund", ...extra });

export const projects: SeedProject[] = [
  p(
    "Safe Haven Children's Home",
    "crisis-response",
    "FCT Abuja",
    "2025-03",
    undefined,
    "A safe, loving home for orphaned children with meals, schooling and care.",
    ["48 children in full-time care", "Every child enrolled in school", "Weekly counselling for every child"],
    { featured: true, goal: 3000000, photos: 3 },
  ),
  p(
    "Survivor Shelter and Healing",
    "gbv",
    "Lagos State",
    "2024-09",
    undefined,
    "Emergency shelter, medical care and counselling for survivors of abuse.",
    ["320 survivors sheltered", "Legal support for 140 cases", "24/7 helpline"],
    { featured: true, goal: 5000000, photos: 3 },
  ),
  p(
    "Displaced Families Relief",
    "crisis-response",
    "Plateau State",
    "2024-01",
    undefined,
    "Food, shelter kits and trauma support for families forced from their homes.",
    ["2,100 families reached", "Temporary classrooms for 800 children", "Clean water for 3 camps"],
    { featured: true, goal: 4000000, photos: 3 },
  ),
  p(
    "Back to School for Orphans",
    "education",
    "Kano State",
    "2025-06",
    undefined,
    "Fees, uniforms and mentoring so orphaned children stay in school.",
    ["650 orphans in school", "Monthly mentoring", "94% still attending after a year"],
    { goal: 2500000, photos: 2 },
  ),
  p(
    "Trauma Counselling Network",
    "health",
    "Enugu State",
    "2025-01",
    undefined,
    "Trained counsellors helping abused and displaced children heal.",
    ["40 counsellors trained", "1,200 sessions a year", "Referral links with 5 clinics"],
    { goal: 2000000, photos: 1 },
  ),
  p(
    "Foster Family Programme",
    "advocacy",
    "Rivers State",
    "2024-05",
    undefined,
    "Placing orphaned children with screened, supported foster families.",
    ["85 children placed", "Monthly home visits", "Foster parent training"],
  ),
  p(
    "Skills for Young Survivors",
    "economic-empowerment",
    "Lagos State",
    "2023-03",
    undefined,
    "Vocational training and start-up kits for young people rebuilding their lives.",
    ["300 trainees", "180 started small businesses", "Savings groups formed"],
  ),
  p(
    "Child Protection Helpline",
    "gbv",
    "FCT Abuja",
    "2022-02",
    "2024-12",
    "A free line for reporting abuse and getting urgent help for children.",
    ["9,000 calls answered", "600 children rescued", "Partnership with police units"],
  ),
  p(
    "Camp Learning Spaces",
    "education",
    "Kogi State",
    "2022-09",
    "2024-07",
    "Catch-up classes for children living in displacement camps.",
    ["1,400 learners", "700 moved into formal school", "Child-friendly spaces in 3 camps"],
  ),
  p(
    "Nutrition for Orphans",
    "health",
    "Kano State",
    "2021-06",
    "2023-05",
    "Nutrition screening and meals for orphaned and vulnerable children.",
    ["5,000 children screened", "1,100 treated for malnutrition", "Caregiver cooking classes"],
  ),
  p(
    "Reuniting Displaced Families",
    "crisis-response",
    "Plateau State",
    "2021-01",
    "2022-12",
    "Tracing and reuniting children separated from their families by conflict.",
    ["210 children reunited", "Family tracing in 12 LGAs", "Follow-up support for every family"],
  ),
  p(
    "Legal Aid for Abuse Survivors",
    "gbv",
    "Enugu State",
    "2020-04",
    "2022-03",
    "Free legal advice and representation for survivors of abuse.",
    ["310 survivors advised", "74 cases in court", "Pro bono lawyer network"],
  ),
  p(
    "Orphan Health Clinic Days",
    "health",
    "Rivers State",
    "2020-01",
    "2021-06",
    "Free check-ups, vaccines and medicine for children in care homes.",
    ["3,000 check-ups", "Vaccines for 1,500 children", "12 care homes covered"],
  ),
  p(
    "Livelihoods for Displaced Parents",
    "economic-empowerment",
    "Kogi State",
    "2019-03",
    "2020-12",
    "Training and grants so displaced parents can provide for their children.",
    ["280 parents trained", "200 start-up grants", "Two cooperatives registered"],
  ),
  p(
    "Community Child Protection",
    "advocacy",
    "Lagos State",
    "2018-05",
    "2019-10",
    "Community watch groups that spot and report abuse early.",
    ["90 community sessions", "60 trained volunteers", "Reports to services doubled"],
  ),
  p(
    "Early Learning for Orphans",
    "education",
    "FCT Abuja",
    "2017-09",
    "2019-07",
    "Early learning centres giving young orphans a strong start.",
    ["8 centres opened", "600 children prepared for school", "32 caregivers trained"],
  ),
  p(
    "Psychosocial Support in Camps",
    "health",
    "Plateau State",
    "2016-06",
    "2018-05",
    "Play therapy and counselling for children who witnessed violence.",
    ["2,400 children supported", "Safe play areas in 4 camps", "Trained camp volunteers"],
  ),
  p(
    "Shelter Repairs for Displaced Families",
    "crisis-response",
    "Kano State",
    "2016-01",
    "2016-12",
    "Blankets, clothing and shelter repairs for displaced families.",
    ["1,800 families supported", "400 shelters repaired", "Clothing for 3,000 children"],
  ),
  p(
    "Founding Outreach",
    "advocacy",
    "FCT Abuja",
    "2015-04",
    "2016-03",
    "Our first year: finding and helping orphaned and abused children in three communities.",
    ["Needs assessments in 3 communities", "200 children supported", "45 volunteers recruited"],
  ),
];

const AREA_CONTEXT: Record<ThematicArea, string> = {
  gbv: "We protect survivors of abuse and help them heal, with shelter, counselling and access to justice.",
  education: "Every child deserves to learn. We remove the barriers that keep vulnerable children out of school.",
  health: "Healing body and mind: we bring health care and trauma support to children who need it most.",
  "economic-empowerment": "We help young people and families earn a living so children can grow up safe at home.",
  "crisis-response": "When families are forced from their homes, we bring shelter, food and care quickly.",
  advocacy: "We work with communities and authorities so every child is protected, without bias.",
};

export function projectBody(project: SeedProject): string[] {
  return [
    AREA_CONTEXT[project.area],
    `The work is delivered with local partners in ${project.location} and reviewed every quarter.`,
  ];
}

export const categories = [
  { name: "News & Events", slug: "news-and-events" },
  { name: "Stories of Hope", slug: "stories-of-hope" },
];

export const posts = [
  {
    title: "Ten Years of Love Without Bias",
    slug: "ten-years-of-love-without-bias",
    category: "news-and-events",
    publishedAt: "2026-10-15",
    excerpt: "Ten years of caring for orphaned, displaced and abused children. Here is what we have learned.",
    body: [
      "We began in 2015 with a few volunteers and three communities. Today we work in seven states.",
      "Our anniversary brought together children, caregivers, partners and supporters to plan the next ten years.",
      "One lesson stands out: every child heals faster when they are loved without bias.",
    ],
    sliderImages: 3,
  },
  {
    title: "How Musa Found a Home Again",
    slug: "how-musa-found-a-home-again",
    category: "stories-of-hope",
    publishedAt: "2026-08-02",
    excerpt: "Orphaned and displaced at nine, Musa now lives with a foster family and is back in school.",
    body: [
      "Musa lost his parents when violence forced his village to flee. He arrived at a camp alone.",
      "Our team traced his relatives, then placed him with a trained foster family when none could be found.",
      "Today he is top of his class and wants to become a doctor.",
    ],
    sliderImages: 2,
  },
  {
    title: "Opening Our New Survivor Shelter",
    slug: "opening-our-new-survivor-shelter",
    category: "news-and-events",
    publishedAt: "2026-05-20",
    excerpt: "A new safe house gives survivors of abuse shelter, medical care and counselling.",
    body: [
      "The shelter has 30 beds, a clinic room and private counselling spaces.",
      "Survivors can stay while they heal and plan their next steps with our team.",
      "Thank you to every donor who made it possible.",
    ],
    sliderImages: 2,
  },
];

const advocacy = (title: string, shortTitle: string, description: string, coreObjective: string) => ({
  title,
  shortTitle,
  description,
  coreObjective,
});

export const advocacyItems = [
  advocacy(
    "Every Child Deserves a Family",
    "Every child deserves a family",
    "We push for foster care and family-based care instead of life in institutions.",
    "Place every orphan in a safe, loving family.",
  ),
  advocacy(
    "End Child Abuse",
    "End child abuse",
    "We train communities to spot abuse early and report it.",
    "Make every community a safe place for children.",
  ),
  advocacy(
    "Protect Displaced Children",
    "Protect displaced children",
    "Children forced from home face the greatest risks. We keep them safe and in school.",
    "No displaced child left without protection.",
  ),
  advocacy(
    "Justice for Survivors",
    "Justice for survivors",
    "We help survivors of abuse get legal support and fair treatment.",
    "Every survivor heard, protected and supported.",
  ),
  advocacy(
    "Education Is a Right",
    "Education is a right",
    "Orphaned and displaced children must not lose their schooling.",
    "Get every vulnerable child into school.",
  ),
  advocacy(
    "Healing After Trauma",
    "Healing after trauma",
    "Counselling and care help children recover from violence and loss.",
    "Trauma support for every child who needs it.",
  ),
  advocacy(
    "Care Without Discrimination",
    "Care without bias",
    "We serve everyone in need, whatever their faith, tribe or background.",
    "Equal care for every person we serve.",
  ),
  advocacy(
    "Stop Child Trafficking",
    "Stop child trafficking",
    "Orphans and displaced children are targeted by traffickers. We raise awareness and rescue.",
    "Protect children from trafficking and exploitation.",
  ),
  advocacy(
    "Safe Shelter for All",
    "Safe shelter for all",
    "Everyone deserves a safe place to sleep, especially survivors and children.",
    "Safe shelter for every survivor and child at risk.",
  ),
];

export const coreValues = [
  { title: "Love Without Bias", description: "We care for every person equally, whatever their background." },
  { title: "Safety First", description: "Every child and survivor in our care is protected from harm." },
  { title: "Dignity & Respect", description: "We treat everyone we serve as family, not as a case." },
  { title: "Transparency", description: "We report openly on how every gift is used." },
  { title: "Community", description: "We work with local communities so care continues for years." },
];

export const pillars = [
  {
    title: "Care for Orphans",
    placement: "value-card",
    icon: "home",
    description: "Safe homes, foster families and schooling for orphaned children.",
  },
  {
    title: "Healing for Survivors",
    placement: "value-card",
    icon: "heart-pulse",
    description: "Shelter, counselling and legal help for survivors of abuse.",
  },
  {
    title: "Relief for the Displaced",
    placement: "value-card",
    icon: "shield",
    description: "Shelter, food and protection for families forced from their homes.",
  },
  {
    title: "Protecting Every Child",
    placement: "bento",
    variant: "teal",
    items: [
      { title: "Safe homes", description: "Loving care for children with no one else." },
      { title: "Rescue and shelter", description: "Urgent help for children and survivors of abuse." },
      { title: "Healing", description: "Counselling that helps children recover from trauma." },
    ],
  },
  {
    title: "Education & Relief",
    placement: "bento",
    variant: "white",
    description: "We keep vulnerable children in school and support families in crisis.",
    tags: ["Scholarships", "Emergency relief"],
  },
  {
    title: "Accountability",
    placement: "bento",
    variant: "navy",
    description: "Every project is tracked, and we publish what we achieve.",
  },
];

export const successStories = [
  {
    projectLabel: "Safe Haven Children's Home",
    name: "Chidi, 11",
    quote: "I had nobody. Now I have a home, friends and teachers who believe in me.",
    impact: "48 orphaned children live safely in our care and attend school.",
  },
  {
    projectLabel: "Survivor Shelter and Healing",
    name: "Grace, 24",
    quote: "The shelter gave me safety, a doctor and a lawyer. Today I run my own small shop.",
    impact: "320 survivors sheltered and supported to rebuild their lives.",
  },
  {
    projectLabel: "Reuniting Displaced Families",
    name: "Musa, 10",
    quote: "I thought I would never see my family again. Now I am home.",
    impact: "210 children reunited with their families.",
  },
];

export const documentaries = [
  // Demo IDs: replace with your own YouTube videos.
  { title: "Ten Years of Love Without Bias (demo)", youtubeId: "DEMO0000001" },
  { title: "Voices from the Shelter (demo)", youtubeId: "DEMO0000002" },
];

export const galleryCaptions = [
  "Children at Safe Haven home",
  "Back-to-school day",
  "Relief distribution in camp",
  "Counselling session",
  "Foster family visit",
  "Learning space in camp",
  "Health check day",
  "Skills training class",
  "Community protection meeting",
  "Early learning centre",
  "Volunteers day",
  "Family reunion",
];

export const partners = [
  "Demo Child Care Trust",
  "Demo Relief Partnership",
  "Demo Justice Fund",
  "Demo Health Alliance",
  "Demo Education Trust",
  "Demo Community Bank",
  "Demo Faith Network",
  "Demo Volunteers Group",
];

export const locations = [
  {
    name: "FCT Abuja (Head Office)",
    address: "12 Demo Close, Wuse II, Abuja, FCT",
    phone: "+234 800 000 0000",
    isHq: true,
  },
  { name: "Lagos State", address: "4 Sample Street, Yaba, Lagos", phone: "+234 800 000 0001" },
  { name: "Kano State", address: "21 Example Road, Kano", phone: "+234 800 000 0002" },
  { name: "Kogi State", address: "7 Placeholder Avenue, Lokoja", phone: "+234 800 000 0003" },
  { name: "Enugu State", address: "15 Demo Crescent, Enugu", phone: "+234 800 000 0004" },
  { name: "Rivers State", address: "9 Sample Lane, Port Harcourt", phone: "+234 800 000 0005" },
  { name: "Plateau State", address: "3 Example Close, Jos", phone: "+234 800 000 0006" },
];

export const impactStats = [
  { label: "children cared for", value: 4800, suffix: "+" },
  { label: "survivors sheltered", value: 1200, suffix: "+" },
  { label: "displaced families helped", value: 6500, suffix: "+" },
  { label: "years of service", value: 10, suffix: "+" },
];

export const about = {
  lead: "Love Without Bias cares for orphaned children, displaced families and survivors of abuse, giving them safety, healing and a future.",
  body: [
    "We were founded in 2015 by volunteers who saw children left alone by conflict, poverty and violence.",
    "Today we run children's homes, survivor shelters, relief for displaced families, schooling and trauma counselling across seven states.",
    "We serve everyone in need, whatever their faith, tribe or background.",
  ],
  closingStatement: "Every person deserves to be loved, without bias.",
  vision: "A world where no child is alone and every survivor is safe.",
  mission: "To shelter, heal and educate orphaned, displaced and abused people, and give them a future.",
  goal: "To reach 20,000 orphaned, displaced and abused people with care by 2030.",
  previewLead: "We care for orphaned children, displaced families and survivors of abuse, without bias.",
  previewText:
    "From safe homes and shelters to schooling and counselling, we walk with each person until they can stand on their own.",
};

export const legal = {
  privacy: [
    "This is a placeholder privacy policy. Replace it with one reviewed by a qualified adviser before launch.",
    "We collect the details you give us when you donate, contact us or subscribe. Card details are handled by our payment provider and never stored by us.",
    "You can ask us to see, correct or delete your information at any time.",
  ],
  terms: [
    "These are placeholder terms of use. Replace them with terms reviewed by a qualified adviser before launch.",
    "Donations are voluntary and used for our charitable purposes. Contact us if a donation was made in error.",
  ],
};
