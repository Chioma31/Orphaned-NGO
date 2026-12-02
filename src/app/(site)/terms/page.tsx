import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { en } from "@/content/en";

export const metadata: Metadata = { title: en.legal.termsTitle, alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return <LegalPage title={en.legal.termsTitle} field="terms" />;
}
