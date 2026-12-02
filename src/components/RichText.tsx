import { RichText as LexicalRichText } from "@payloadcms/richtext-lexical/react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Data = ComponentProps<typeof LexicalRichText>["data"];

/** Rich text from the admin, styled with Tailwind Typography in brand colours. */
export function RichText({ data, className }: { data: Data | null | undefined; className?: string }) {
  if (!data) return null;
  return (
    <LexicalRichText
      data={data}
      disableContainer={false}
      className={cn(
        "prose max-w-none prose-slate",
        "prose-headings:font-serif prose-headings:text-ink prose-p:leading-[1.8] prose-p:text-muted",
        "prose-a:text-primary-dark prose-a:underline-offset-4 prose-strong:text-slate",
        "prose-li:text-muted prose-li:marker:text-primary-dark",
        className,
      )}
    />
  );
}
