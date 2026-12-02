import { ArrowLeft, ArrowRight } from "lucide-react";
import { en } from "@/content/en";
import { Button } from "./Button";

/**
 * "← Previous · Page 1 of 2 · Next →" pills. `hrefFor` builds the URL for a
 * page so existing filters are kept.
 */
export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label={en.common.pagination} className="mt-14 flex items-center justify-center gap-4">
      {page > 1 ? (
        <Button href={hrefFor(page - 1)} variant="pill" size="sm" rel="prev">
          <ArrowLeft aria-hidden="true" className="size-4" /> {en.common.previous}
        </Button>
      ) : null}
      <span className="text-sm text-muted">{en.common.pageOf(page, totalPages)}</span>
      {page < totalPages ? (
        <Button href={hrefFor(page + 1)} variant="pill" size="sm" rel="next">
          {en.common.next} <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      ) : null}
    </nav>
  );
}

/** Build "/path?a=1&page=2", dropping empty values and page 1. */
export function buildHref(path: string, params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || (key === "page" && Number(value) <= 1)) continue;
    query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${path}?${qs}` : path;
}
