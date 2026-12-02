import { revalidateTag } from "next/cache";
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from "payload";

/**
 * Cache tags. Public pages wrap their Payload queries in `"use cache"` +
 * `cacheTag(<collection or global slug>)`; these hooks expire that tag when
 * an editor saves, so the change is live on the next page view.
 */
function expireTags(req: PayloadRequest, tags: string[]) {
  // Set by the seed script, which runs outside Next.js.
  if (req.context.disableRevalidate) return;
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch (error) {
      req.payload.logger.warn({ msg: `Could not revalidate cache tag "${tag}"`, err: error });
    }
  }
}

/** afterChange + afterDelete hooks that expire the given cache tags. */
export function revalidateCollection(...tags: string[]): {
  afterChange: CollectionAfterChangeHook[];
  afterDelete: CollectionAfterDeleteHook[];
} {
  return {
    afterChange: [
      ({ doc, req }) => {
        expireTags(req, tags);
        return doc;
      },
    ],
    afterDelete: [
      ({ doc, req }) => {
        expireTags(req, tags);
        return doc;
      },
    ],
  };
}

export function revalidateGlobal(...tags: string[]): GlobalAfterChangeHook[] {
  return [
    ({ doc, req }) => {
      expireTags(req, tags);
      return doc;
    },
  ];
}
