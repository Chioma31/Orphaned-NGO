import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";
import sharp from "sharp";
import {
  AdvocacyItems,
  Categories,
  CoreValues,
  Documentaries,
  GalleryImages,
  ImpactStats,
  Locations,
  Partners,
  Pillars,
  SuccessStories,
  TeamMembers,
} from "./collections/content";
import { Media } from "./collections/Media";
import { Posts } from "./collections/Posts";
import { Projects } from "./collections/Projects";
import { ContactMessages, Donations, PaymentEvents, Subscribers } from "./collections/records";
import { Users } from "./collections/Users";
import { getServerEnv } from "./env";
import { emailAdapter } from "./lib/email/adapter";
import { AboutPage, LegalPages } from "./globals/pages";
import { Settings } from "./globals/Settings";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const env = getServerEnv();

export default buildConfig({
  serverURL: env.NEXT_PUBLIC_SITE_URL,
  csrf: [env.NEXT_PUBLIC_SITE_URL],
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " · Admin" },
    components: { beforeDashboard: ["/components/admin/DonationsDashboard#DonationsDashboard"] },
  },
  collections: [
    // Content
    Projects,
    Posts,
    Categories,
    AdvocacyItems,
    Locations,
    Media,
    // Home page
    Pillars,
    SuccessStories,
    Documentaries,
    GalleryImages,
    Partners,
    ImpactStats,
    // About
    CoreValues,
    TeamMembers,
    // Donations
    Donations,
    PaymentEvents,
    // Inbox
    ContactMessages,
    Subscribers,
    // Admin
    Users,
  ],
  globals: [Settings, AboutPage, LegalPages],
  editor: lexicalEditor(),
  secret: env.PAYLOAD_SECRET,
  db: postgresAdapter({
    pool: { connectionString: env.DATABASE_URL },
  }),
  sharp,
  email: emailAdapter(env),
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
