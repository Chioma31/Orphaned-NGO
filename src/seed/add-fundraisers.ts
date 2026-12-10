/*
 * Add the starter fundraisers to a database that already has content:
 * `pnpm seed:fundraisers`. Reuses a photo already in the media library when
 * one with the same alt text exists, otherwise uploads it from /photos.
 */
import { getPayload } from "payload";
import config from "../payload.config";
import { seedFundraisers } from "./fundraisers";
import { loadPhoto } from "./photos";

const context = { disableRevalidate: true };
const payload = await getPayload({ config });

async function imageFor(key: string): Promise<number> {
  const photo = await loadPhoto(key);
  if (!photo) throw new Error(`No photo for "${key}". Check /photos and src/seed/photos.ts.`);
  const { docs } = await payload.find({
    collection: "media",
    where: { alt: { equals: photo.alt } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (docs[0]) return docs[0].id;
  const doc = await payload.create({
    collection: "media",
    data: { alt: photo.alt },
    file: { data: photo.data, mimetype: photo.mimetype, name: photo.name, size: photo.data.length },
    overrideAccess: true,
    // Fresh per upload, see createImage in index.ts.
    context: { ...context },
  });
  return doc.id;
}

try {
  const created = await seedFundraisers(payload, imageFor, context);
  payload.logger.info(`✔ Added ${created} fundraiser(s).`);
  process.exit(0);
} catch (error) {
  payload.logger.error(error);
  process.exit(1);
}
