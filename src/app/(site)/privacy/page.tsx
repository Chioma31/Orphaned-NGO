import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { en } from "@/content/en";

export const metadata: Metadata = { title: en.legal.privacyTitle, alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return <LegalPage title={en.legal.privacyTitle} field="privacyPolicy" />;
}
