import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

const ADDRESS = "Ring Rd 2, Abuja 9001101, Federal Capital Territory, Nigeria";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN
     CREATE TYPE "public"."enum_donations_kind" AS ENUM('cash', 'in_kind');
   EXCEPTION WHEN duplicate_object THEN null; END $$;
   DO $$ BEGIN
     CREATE TYPE "public"."enum_donations_in_kind_category" AS ENUM('feeding', 'clothing', 'health', 'education', 'socials');
   EXCEPTION WHEN duplicate_object THEN null; END $$;
   ALTER TABLE "donations" ADD COLUMN IF NOT EXISTS "kind" "enum_donations_kind" DEFAULT 'cash' NOT NULL;
   ALTER TABLE "donations" ADD COLUMN IF NOT EXISTS "in_kind_category" "enum_donations_in_kind_category";`);

  // New head office address, shown on the contact page, footer and home page.
  await db.execute(sql`UPDATE "settings" SET "address" = ${ADDRESS};`);
  await db.execute(sql`
   UPDATE "locations" SET "address" = ${ADDRESS},
     "map_url" = ${`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`}
   WHERE "is_hq" = true;`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "donations" DROP COLUMN IF EXISTS "in_kind_category";
   ALTER TABLE "donations" DROP COLUMN IF EXISTS "kind";
   DROP TYPE IF EXISTS "public"."enum_donations_in_kind_category";
   DROP TYPE IF EXISTS "public"."enum_donations_kind";`);
}
