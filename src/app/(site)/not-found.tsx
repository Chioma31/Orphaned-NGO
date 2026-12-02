import { NotFoundState } from "@/components/ErrorState";

/** Shown when a page calls notFound(), e.g. an unknown project or post slug. */
export default function NotFound() {
  return <NotFoundState />;
}
