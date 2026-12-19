import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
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
import { Fundraisers } from "./collections/Fundraisers";
import { Projects } from "./collections/Projects";
import { ContactMessages, Donations, PaymentEvents, Subscribers } from "./collections/records";
import { Users } from "./collections/Users";
import { getServerEnv } from "./env";
import { emailAdapter } from "./lib/email/adapter";
import { AboutPage, LegalPages } from "./globals/pages";
import { Settings } from "./globals/Settings";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const env = getServerEnv();

// Browser Origin headers never include a trailing slash. Payload compares the Origin
// verbatim against serverURL + csrf, so a trailing slash in NEXT_PUBLIC_SITE_URL makes
// every authenticated POST (saves, logout) fail CSRF. Normalise it away for good.
const siteURL = env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");

export default buildConfig({
  serverURL: siteURL,
  csrf: [siteURL],
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " · Admin" },
    components: { beforeDashboard: ["/components/admin/DonationsDashboard#DonationsDashboard"] },
  },
  collections: [
    // Content
    Projects,
    Fundraisers,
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
    // Dev auto-syncs the schema; production runs committed migrations (`pnpm migrate`).
    push: process.env.NODE_ENV !== "production",
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  sharp,
  plugins: env.S3_BUCKET
    ? [
        s3Storage({
          collections: { media: true },
          bucket: env.S3_BUCKET,
          config: {
            endpoint: env.S3_ENDPOINT,
            region: env.S3_REGION,
            // Bucket in the path, not the hostname: providers like Neon only have certificates for one subdomain level.
            forcePathStyle: true,
            credentials: { accessKeyId: env.S3_ACCESS_KEY_ID ?? "", secretAccessKey: env.S3_SECRET_ACCESS_KEY ?? "" },
          },
        }),
      ]
    : [],
  email: emailAdapter(env),
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
