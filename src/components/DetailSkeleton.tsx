import { Container } from "@/components/ui/primitives";

/** Loading placeholder for project and blog detail pages. */
export function DetailSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-[300px] bg-navy/90" />
      <Container className="max-w-3xl space-y-4 py-16">
        <div className="h-4 w-1/3 rounded bg-soft" />
        <div className="h-10 w-3/4 rounded bg-soft" />
        <div className="h-4 rounded bg-soft" />
        <div className="h-4 rounded bg-soft" />
        <div className="h-4 w-5/6 rounded bg-soft" />
      </Container>
    </div>
  );
}
