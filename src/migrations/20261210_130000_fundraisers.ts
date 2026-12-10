import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_fundraisers_status" AS ENUM('active', 'ended');
  CREATE TABLE "fundraisers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar,
  	"cover_image_id" integer NOT NULL,
  	"summary" varchar NOT NULL,
  	"story" jsonb,
  	"goal_amount" numeric NOT NULL,
  	"offline_raised" numeric DEFAULT 0,
  	"offline_donors" numeric DEFAULT 0,
  	"project_id" integer,
  	"status" "enum_fundraisers_status" DEFAULT 'active' NOT NULL,
  	"end_date" timestamp(3) with time zone,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "donations" ADD COLUMN "fundraiser_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "fundraisers_id" integer;
  ALTER TABLE "fundraisers" ADD CONSTRAINT "fundraisers_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fundraisers" ADD CONSTRAINT "fundraisers_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "fundraisers_slug_idx" ON "fundraisers" USING btree ("slug");
  CREATE INDEX "fundraisers_cover_image_idx" ON "fundraisers" USING btree ("cover_image_id");
  CREATE INDEX "fundraisers_project_idx" ON "fundraisers" USING btree ("project_id");
  CREATE INDEX "fundraisers_sort_order_idx" ON "fundraisers" USING btree ("sort_order");
  CREATE INDEX "fundraisers_updated_at_idx" ON "fundraisers" USING btree ("updated_at");
  CREATE INDEX "fundraisers_created_at_idx" ON "fundraisers" USING btree ("created_at");
  ALTER TABLE "donations" ADD CONSTRAINT "donations_fundraiser_id_fundraisers_id_fk" FOREIGN KEY ("fundraiser_id") REFERENCES "public"."fundraisers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fundraisers_fk" FOREIGN KEY ("fundraisers_id") REFERENCES "public"."fundraisers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "donations_fundraiser_idx" ON "donations" USING btree ("fundraiser_id");
  CREATE INDEX "payload_locked_documents_rels_fundraisers_id_idx" ON "payload_locked_documents_rels" USING btree ("fundraisers_id");`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fundraisers" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "fundraisers" CASCADE;
  ALTER TABLE "donations" DROP CONSTRAINT "donations_fundraiser_id_fundraisers_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_fundraisers_fk";
  
  DROP INDEX "donations_fundraiser_idx";
  DROP INDEX "payload_locked_documents_rels_fundraisers_id_idx";
  ALTER TABLE "donations" DROP COLUMN "fundraiser_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "fundraisers_id";
  DROP TYPE "public"."enum_fundraisers_status";`);
}
