import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "donations" ADD COLUMN "payment_charged_amount" numeric;
  ALTER TABLE "donations" ADD COLUMN "payment_charged_currency" varchar;
  ALTER TABLE "donations" ADD COLUMN "payment_exchange_rate" numeric;
  ALTER TABLE "settings" ADD COLUMN "donations_usd_to_ngn_rate" numeric DEFAULT 1500;`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "donations" DROP COLUMN "payment_charged_amount";
  ALTER TABLE "donations" DROP COLUMN "payment_charged_currency";
  ALTER TABLE "donations" DROP COLUMN "payment_exchange_rate";
  ALTER TABLE "settings" DROP COLUMN "donations_usd_to_ngn_rate";`);
}
