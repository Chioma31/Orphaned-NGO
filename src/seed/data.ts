/*
 * Demo content for `pnpm seed`. All names, numbers, people and organisations
 * are fictional. Replace through the admin panel before launch (see
 * TODO-CONTENT.md).
 */

export type ThematicArea = "gbv" | "education" | "health" | "economic-empowerment" | "crisis-response" | "advocacy";

export interface SeedProject {
  title: string;
  funder: string;
  location: string;
  start: string; // YYYY-MM
  end?: string; // YYYY-MM; omitted = ongoing
  area: ThematicArea;
  summary: string;
  achievements: string[];
  featured?: boolean;
  goal?: number;
  /** Number of extra gallery photos (0–3). */
  photos?: number;
}

const AREA_CONTEXT: Record<ThematicArea, string> = {
  gbv: "The project works with survivors, community leaders, police and health workers so that every report of violence leads to care, protection and justice.",
  education:
    "The project removes the barriers that keep girls and vulnerable children out of school, from fees and uniforms to safety on the way to class.",
  health:
    "The project brings essential health services closer to women and children in hard-to-reach communities and trains local volunteers to keep them running.",
  "economic-empowerment":
    "The project gives women the skills, start-up support and savings groups they need to earn an income and make decisions for their households.",
  "crisis-response":
    "The project provides emergency relief and longer-term recovery support to families displaced by conflict, flooding and other crises.",
  advocacy:
    "The project works with lawmakers, traditional and religious leaders and the media to change the laws and norms that hold women and girls back.",
};

export const projects: SeedProject[] = [
  {
    title: "Safe Spaces for Survivors",
    funder: "Demo Women's Fund / FCT Social Development Secretariat",
    location: "FCT Abuja",
    start: "2025-03",
    area: "gbv",
    summary:
      "Running two survivor-centred safe spaces offering counselling, medical referral and legal aid to women and girls affected by violence.",
    achievements: [
      "640 survivors received counselling and case management",
      "Referral pathway agreed with four hospitals and two police divisions",
      "38 community volunteers trained in psychological first aid",
    ],
    featured: true,
    goal: 3000000,
    photos: 3,
  },
  {
    title: "Back to School Girls Initiative",
    funder: "Brightpath Education Trust",
    location: "Kano State",
    start: "2024-09",
    area: "education",
    summary:
      "Helping out-of-school girls re-enrol and stay in school through scholarships, mentoring and safe transport.",
    achievements: [
      "1,150 girls re-enrolled in 24 schools",
      "Monthly mentoring circles in every partner school",
      "School-based management committees trained on retention",
    ],
    featured: true,
    goal: 5000000,
    photos: 3,
  },
  {
    title: "Mothers and Newborns First",
    funder: "Northstar Health Trust / Kogi State Primary Health Care Board",
    location: "Kogi State",
    start: "2024-01",
    area: "health",
    summary:
      "Strengthening antenatal care, skilled birth attendance and newborn care in 12 rural primary health centres.",
    achievements: [
      "Skilled birth attendance rose from 41% to 68% in project facilities",
      "60 midwives and community health workers trained",
      "Emergency transport scheme covering 30 villages",
    ],
    featured: true,
    goal: 4000000,
    photos: 3,
  },
  {
    title: "Women in Enterprise",
    funder: "Demo Microfinance Foundation",
    location: "Lagos State",
    start: "2025-06",
    area: "economic-empowerment",
    summary:
      "Business training, start-up kits and savings groups for women running small businesses in informal markets.",
    achievements: [
      "420 women completed a 10-week business course",
      "35 village savings and loan groups formed",
      "Average monthly income of participants up by 54%",
    ],
    goal: 2500000,
    photos: 2,
  },
  {
    title: "Flood Response and Recovery",
    funder: "Riverbank Relief Partnership",
    location: "Kogi State",
    start: "2024-10",
    end: "2025-09",
    area: "crisis-response",
    summary:
      "Emergency shelter, food and hygiene kits for families displaced by flooding, followed by livelihood recovery support.",
    achievements: [
      "2,300 households received relief packages",
      "Temporary learning spaces kept 900 children in school",
      "Seed and tool kits for 500 farming households",
    ],
    photos: 2,
  },
  {
    title: "End Child Marriage Campaign",
    funder: "Equal Futures Network",
    location: "Plateau State",
    start: "2023-05",
    end: "2025-04",
    area: "advocacy",
    summary: "Community dialogues and engagement with traditional leaders to delay marriage and keep girls in school.",
    achievements: [
      "42 traditional and religious leaders signed a community pledge",
      "Child Rights Law awareness reached 18,000 people by radio",
      "Community watch groups set up in 15 villages",
    ],
    photos: 2,
  },
  {
    title: "Youth Digital Skills Hub",
    funder: "Demo Technology Foundation",
    location: "Enugu State",
    start: "2025-01",
    area: "economic-empowerment",
    summary: "Free digital literacy and freelancing courses for young women and young people with disabilities.",
    achievements: [
      "300 trainees completed foundation courses",
      "Half of graduates earning online within six months",
      "Accessible computer lab with assistive software",
    ],
    goal: 2000000,
    photos: 1,
  },
  {
    title: "Community Health Volunteers",
    funder: "Northstar Health Trust",
    location: "Rivers State",
    start: "2022-02",
    end: "2024-12",
    area: "health",
    summary:
      "Training and equipping community volunteers to reach mothers and children with health education and referrals.",
    achievements: [
      "120 volunteers trained and equipped",
      "26,000 household visits completed",
      "Childhood immunisation coverage up by 22 percentage points",
    ],
    photos: 1,
  },
  {
    title: "Legal Aid for Women",
    funder: "Justice for All Demo Fund",
    location: "FCT Abuja",
    start: "2023-03",
    area: "gbv",
    summary: "Free legal advice and representation for women facing violence, disinheritance or unlawful eviction.",
    achievements: [
      "310 women received legal advice",
      "74 cases taken to court, 51 concluded",
      "Partnership with the state bar association pro bono unit",
    ],
    goal: 1500000,
  },
  {
    title: "Inclusive Classrooms",
    funder: "Brightpath Education Trust",
    location: "Lagos State",
    start: "2022-09",
    end: "2024-07",
    area: "education",
    summary: "Making public primary schools accessible and welcoming for children with disabilities.",
    achievements: [
      "18 schools fitted with ramps and accessible toilets",
      "240 teachers trained in inclusive teaching",
      "430 children with disabilities enrolled",
    ],
  },
  {
    title: "Nutrition for Under-Fives",
    funder: "Demo Child Health Alliance / Kano State Nutrition Office",
    location: "Kano State",
    start: "2021-06",
    end: "2023-05",
    area: "health",
    summary: "Community-based screening and treatment of acute malnutrition in children under five.",
    achievements: [
      "14,000 children screened",
      "1,900 children treated with a 92% recovery rate",
      "Cooking demonstrations for 3,500 caregivers",
    ],
  },
  {
    title: "Women's Leadership Academy",
    funder: "Equal Futures Network",
    location: "Enugu State",
    start: "2021-01",
    end: "2022-12",
    area: "advocacy",
    summary: "Training women to stand for local office, join community councils and speak up on public decisions.",
    achievements: [
      "160 women completed the academy",
      "23 graduates elected or appointed to local bodies",
      "Peer network active in nine local government areas",
    ],
  },
  {
    title: "Displaced Children Learning Programme",
    funder: "Riverbank Relief Partnership",
    location: "Plateau State",
    start: "2020-04",
    end: "2022-03",
    area: "crisis-response",
    summary: "Catch-up classes, psychosocial support and school supplies for children living in displacement camps.",
    achievements: [
      "1,400 children attended catch-up classes",
      "700 children moved into formal schools",
      "Child-friendly spaces in three camps",
    ],
  },
  {
    title: "Menstrual Health in Schools",
    funder: "Demo Girls' Health Fund",
    location: "Rivers State",
    start: "2020-01",
    end: "2021-06",
    area: "health",
    summary: "Menstrual health education, reusable pad kits and private washrooms so girls do not miss school.",
    achievements: [
      "5,000 reusable pad kits distributed",
      "Girls' absenteeism down by a third in partner schools",
      "Local tailoring group trained to make pads",
    ],
  },
  {
    title: "Skills for Widows",
    funder: "Demo Microfinance Foundation",
    location: "Kogi State",
    start: "2019-03",
    end: "2020-12",
    area: "economic-empowerment",
    summary: "Vocational training and start-up grants for widows supporting children on their own.",
    achievements: [
      "280 widows trained in tailoring, soap making and food processing",
      "Start-up grants for 200 new businesses",
      "Two cooperatives registered",
    ],
  },
  {
    title: "Community Dialogues on GBV",
    funder: "Justice for All Demo Fund",
    location: "Lagos State",
    start: "2018-05",
    end: "2019-10",
    area: "gbv",
    summary:
      "Facilitated community conversations with men, women and youth to challenge attitudes that excuse violence.",
    achievements: [
      "90 dialogue sessions with 4,200 participants",
      "Male champions network of 60 members",
      "Reports of violence to formal services doubled",
    ],
  },
  {
    title: "Early Childhood Learning Centres",
    funder: "Brightpath Education Trust",
    location: "FCT Abuja",
    start: "2017-09",
    end: "2019-07",
    area: "education",
    summary: "Community-run early learning centres giving young children a strong start before primary school.",
    achievements: [
      "Eight centres opened in underserved communities",
      "600 children prepared for primary school",
      "32 caregivers trained in early childhood education",
    ],
  },
  {
    title: "HIV Prevention for Adolescent Girls",
    funder: "Demo Health Partnership / State AIDS Control Agency",
    location: "Enugu State",
    start: "2016-06",
    end: "2018-05",
    area: "health",
    summary: "Peer education, testing and referral services for adolescent girls and young women.",
    achievements: [
      "9,000 young women reached by peer educators",
      "4,100 tested for HIV and given results",
      "All positive cases linked to treatment",
    ],
  },
  {
    title: "Foundation Launch Outreach",
    funder: "Founding members and local donors",
    location: "FCT Abuja",
    start: "2015-04",
    end: "2016-03",
    area: "advocacy",
    summary: "Our first year: community needs assessments and outreach to women and children in three communities.",
    achievements: [
      "Needs assessments in three communities",
      "First 200 families supported with school materials and food",
      "Volunteer base of 45 people built",
    ],
  },
];

export function projectBody(project: SeedProject): string[] {
  return [
    `${project.summary} ${AREA_CONTEXT[project.area]}`,
    `Activities are delivered with local partners in ${project.location} and are monitored every quarter against agreed targets. Lessons from this project feed into our wider programmes across Nigeria.`,
  ];
}

export const categories = [
  { name: "News & Events", slug: "news-and-events" },
  { name: "Impact Stories", slug: "impact-stories" },
];

export const posts = [
  {
    title: "Ten Years of Restoring Hope",
    slug: "ten-years-of-restoring-hope",
    category: "news-and-events",
    publishedAt: "2026-10-15",
    excerpt:
      "This year we marked ten years of work with women, children and families across Nigeria. Here is what we have learned.",
    body: [
      "When the foundation started in 2015, it was a small group of volunteers visiting three communities in Abuja. Ten years later, we work in seven states with a team of staff, volunteers and partners.",
      "Our anniversary event brought together survivors, teachers, health workers, partners and government officials to look back on a decade of work and to plan the next one.",
      "The message from every community was the same: change lasts when it is led by the people it is meant to serve. That is the principle we will carry into our next ten years.",
    ],
    sliderImages: 4,
  },
  {
    title: "How Amina Went Back to School",
    slug: "how-amina-went-back-to-school",
    category: "impact-stories",
    publishedAt: "2026-08-02",
    excerpt:
      "At 14, Amina had been out of school for two years. A scholarship and a mentor changed that. Her story shows what support can do.",
    body: [
      "Amina left school when her family could no longer afford fees and uniforms. She spent her days helping at her aunt's market stall and thought her education was over.",
      "Through the Back to School Girls Initiative she received a scholarship, school materials and a mentor who met her every month. Her teachers say she now leads her class in mathematics.",
      "Stories like Amina's are why we keep pushing for every girl to be in school, safe and learning.",
    ],
    sliderImages: 3,
  },
  {
    title: "Community Health Volunteers Honoured",
    slug: "community-health-volunteers-honoured",
    category: "news-and-events",
    publishedAt: "2026-05-20",
    excerpt: "We celebrated the volunteers who made more than 26,000 home visits to mothers and young children.",
    body: [
      "Community health volunteers are the backbone of our health programmes. They walk long distances to visit mothers, check on newborns and refer families to clinics.",
      "At a ceremony in Port Harcourt we recognised 120 volunteers for their service and presented each with a certificate and a new kit.",
      "We are grateful to every volunteer and to the health authorities who work alongside them.",
    ],
    sliderImages: 2,
  },
];

export const advocacyItems = [
  {
    title: "Challenge Gender Stereotypes",
    shortTitle: "Break the stereotype",
    description:
      "Ideas about what girls and boys can do shape their choices from an early age. We work with schools, parents and the media to show children that their futures are not limited by gender.",
    coreObjective: "Ensure every child can choose their path based on talent and interest, not gender.",
  },
  {
    title: "Gender Equity",
    shortTitle: "Equal chances for all",
    description:
      "Equal treatment is not enough when people start from different places. We push for policies and services that give women and girls the support they need to take part fully.",
    coreObjective: "Close the gaps that keep women and girls from equal opportunities.",
  },
  {
    title: "Say No to FGM",
    shortTitle: "Say no to FGM",
    description:
      "Female genital mutilation causes lifelong harm. We work with health workers, faith leaders and families to end the practice and support survivors.",
    coreObjective: "End female genital mutilation in the communities where we work.",
  },
  {
    title: "End Violence Against Women",
    shortTitle: "Violence is never okay",
    description:
      "One in three women experiences violence in her lifetime. We support survivors and work with communities, police and courts so that violence is reported, punished and prevented.",
    coreObjective: "Make every community a place where women are safe at home and in public.",
  },
  {
    title: "Equity Is Not a Favour",
    shortTitle: "Equity is not a favour",
    description:
      "Fair treatment is a right, not a gift. We remind decision-makers that investing in women and girls is an obligation and benefits everyone.",
    coreObjective: "Change how leaders talk about and fund women's rights.",
  },
  {
    title: "Education Is Your Right",
    shortTitle: "Education is your right",
    description:
      "Millions of Nigerian children are out of school, most of them girls. We campaign for free, safe and inclusive schooling and help children get back to class.",
    coreObjective: "Get every child into school and keep them there.",
  },
  {
    title: "Stand for Disability Rights",
    shortTitle: "Disability rights now",
    description:
      "Women and children with disabilities face extra barriers. We push for accessible schools, clinics and services and for the full use of the national disability law.",
    coreObjective: "Make our programmes and public services fully accessible.",
  },
  {
    title: "Maternal & Child Health Is a Human Right",
    shortTitle: "Healthy mothers, healthy children",
    description:
      "No woman should die giving life. We campaign for skilled care at every birth and for health services that reach the most remote communities.",
    coreObjective: "Reduce preventable deaths of mothers and children under five.",
  },
  {
    title: "End Harmful Social Norms & Traditional Practices",
    shortTitle: "End harmful practices",
    description:
      "Practices such as child marriage and widowhood rites harm women and girls. We work with traditional leaders to replace them with customs that protect dignity.",
    coreObjective: "Replace harmful practices with ones that protect women's and children's rights.",
  },
];

export const coreValues = [
  {
    title: "Transparency & Accountability",
    description: "We report openly on how we use every naira and on the results we achieve.",
  },
  { title: "Dignity & Respect", description: "We treat every person we serve as a partner, not a case." },
  {
    title: "Community Ownership",
    description: "Communities lead the work, so the change lasts after a project ends.",
  },
  {
    title: "Inclusion",
    description: "We make sure women and children with disabilities and from minority groups are not left out.",
  },
  {
    title: "Integrity",
    description: "We hold ourselves to the highest ethical standards and protect everyone we work with from harm.",
  },
];

export const pillars = [
  {
    title: "Legal Protection & Advocacy",
    placement: "value-card",
    icon: "gavel",
    description: "We push for laws that protect women and children and help families use them.",
  },
  {
    title: "Integrated Care",
    placement: "value-card",
    icon: "heart-pulse",
    description: "Health, counselling and shelter support brought together around each family's needs.",
  },
  {
    title: "Economic Empowerment",
    placement: "value-card",
    icon: "hand-coins",
    description: "Skills, savings and start-up support so women can earn and decide for themselves.",
  },
  {
    title: "Ending GBV & SGBV",
    placement: "bento",
    variant: "teal",
    items: [
      { title: "Survivor support", description: "Counselling, medical referral and safe spaces for survivors." },
      { title: "Access to justice", description: "Free legal aid and support through the court process." },
      { title: "Prevention", description: "Community dialogues that change the attitudes behind violence." },
    ],
  },
  {
    title: "Education & Crisis Response",
    placement: "bento",
    variant: "white",
    description: "We get children back to school and support families through floods, conflict and displacement.",
    tags: ["Scholarships", "Emergency relief"],
  },
  {
    title: "Monitoring & Evaluation",
    placement: "bento",
    variant: "navy",
    description: "Every project is tracked against clear targets, and we publish what works and what does not.",
  },
];

export const successStories = [
  {
    projectLabel: "Safe Spaces for Survivors",
    name: "Grace, 29",
    quote:
      "I came here with nothing but fear. The counsellors listened, helped me see a doctor and found me a lawyer. Today I run my own small shop and my children are safe.",
    impact: "Grace is one of 640 survivors supported through counselling and case management.",
  },
  {
    projectLabel: "Back to School Girls Initiative",
    name: "Amina, 14",
    quote:
      "I thought I would never go back to school. Now I am the best in my class in mathematics, and I want to become an engineer.",
    impact: "1,150 girls re-enrolled in school, with 94% still attending a year later.",
  },
  {
    projectLabel: "Women in Enterprise",
    name: "Ngozi, 41",
    quote:
      "The training taught me to keep records and save. My business has doubled and I can pay my children's school fees on time.",
    impact: "Average monthly income of participants rose by 54% within a year.",
  },
];

export const documentaries = [
  // Demo IDs: replace with your own YouTube videos.
  { title: "Ten Years of Restoring Hope (demo)", youtubeId: "DEMO0000001" },
  { title: "Voices from the Safe Spaces (demo)", youtubeId: "DEMO0000002" },
];

export const galleryCaptions = [
  "Skill acquisition training session",
  "Back-to-school distribution day",
  "Community health outreach",
  "Women's savings group meeting",
  "Mentoring circle for girls",
  "Flood relief distribution",
  "Midwives training workshop",
  "Digital skills class",
  "Community dialogue on GBV",
  "Early learning centre",
  "Volunteers awards ceremony",
  "Traditional leaders' pledge signing",
];

export const partners = [
  "Northstar Health Trust",
  "Brightpath Education Trust",
  "Equal Futures Network",
  "Riverbank Relief Partnership",
  "Demo Women's Fund",
  "Justice for All Demo Fund",
  "Demo Microfinance Foundation",
  "Demo Technology Foundation",
  "Demo Child Health Alliance",
  "Demo Girls' Health Fund",
  "Harmony Community Bank",
  "Sunrise Faith Network",
  "Green Valley Cooperative",
  "Unity Media Group",
  "Open Hands Volunteers",
];

export const locations = [
  {
    name: "FCT Abuja (Head Office)",
    address: "12 Demo Close, Wuse II, Abuja, FCT",
    phone: "+234 800 000 0000",
    isHq: true,
  },
  { name: "Lagos State", address: "4 Sample Street, Yaba, Lagos", phone: "+234 800 000 0001" },
  { name: "Kano State", address: "21 Example Road, Nassarawa GRA, Kano", phone: "+234 800 000 0002" },
  { name: "Kogi State", address: "7 Placeholder Avenue, Lokoja, Kogi", phone: "+234 800 000 0003" },
  { name: "Enugu State", address: "15 Demo Crescent, Independence Layout, Enugu", phone: "+234 800 000 0004" },
  { name: "Rivers State", address: "9 Sample Lane, Old GRA, Port Harcourt, Rivers", phone: "+234 800 000 0005" },
  { name: "Plateau State", address: "3 Example Close, Rayfield, Jos, Plateau", phone: "+234 800 000 0006" },
];

export const impactStats = [
  { label: "women reached", value: 12500, suffix: "+" },
  { label: "children supported", value: 3200, suffix: "+" },
  { label: "states", value: 7, suffix: "" },
  { label: "years of service", value: 10, suffix: "+" },
];

export const about = {
  lead: "Hope Rising Foundation for Women and Children is a non-profit organisation that works with communities across Nigeria to protect the rights, health and dignity of women, children and less-privileged families.",
  body: [
    "We were founded in 2015 by a group of volunteers who saw how violence, poverty and lack of schooling held women and girls back in their own neighbourhoods.",
    "Today we run programmes in protection from violence, education, maternal and child health, economic empowerment and crisis response. We work through local partners, community volunteers and government services, so that support continues after a project ends.",
    "Our teams work in the Federal Capital Territory and in Lagos, Kano, Kogi, Enugu, Rivers and Plateau States.",
  ],
  closingStatement:
    "We believe lasting change comes when communities lead it, and we measure our success by the lives that change for good.",
  vision: "A Nigeria where every woman and child lives in safety, dignity and opportunity.",
  mission:
    "To protect, educate and empower women, children and less-privileged families through community-led programmes, advocacy and partnership.",
  goal: "To reach 50,000 women and children with protection, education, health and livelihood support by 2030.",
  previewLead:
    "We stand with women, children and less-privileged families, working with communities to protect rights and open up opportunities.",
  previewText:
    "From safe spaces for survivors to scholarships, health outreach and business training, our programmes are designed with the people they serve and delivered with local partners.",
};

export const legal = {
  privacy: [
    "This is a placeholder privacy policy. Replace it with a policy reviewed by a qualified adviser before launch.",
    "We collect the personal information you give us when you donate, contact us or subscribe to our newsletter, such as your name, email address and phone number. Card details are processed by our payment provider and never stored by us.",
    "We use this information to process donations, send receipts, answer your messages and, if you agree, send you updates. You can ask us to see, correct or delete your information at any time by emailing us.",
  ],
  terms: [
    "These are placeholder terms of use. Replace them with terms reviewed by a qualified adviser before launch.",
    "By using this website you agree to use it lawfully. Content on this site belongs to the foundation unless stated otherwise and may not be reused without permission.",
    "Donations are voluntary and are used for our charitable purposes. Contact us if you believe a donation was made in error.",
  ],
};
