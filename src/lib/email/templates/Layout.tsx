import type { ReactNode } from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "react-email";
import { brand } from "../theme";
import { receiptRows, type ReceiptData } from "../receipt-data";

/** Shared email frame: org name header, content, footer. */
export function EmailLayout({ preview, data, children }: { preview: string; data: ReceiptData; children: ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: brand.soft, fontFamily: "Helvetica, Arial, sans-serif", margin: 0 }}>
        <Container style={{ maxWidth: 560, margin: "32px auto", backgroundColor: "#ffffff", borderRadius: 16 }}>
          <Section style={{ backgroundColor: brand.primaryDark, borderRadius: "16px 16px 0 0", padding: "24px 32px" }}>
            <Heading as="h1" style={{ color: "#ffffff", fontSize: 18, margin: 0, textTransform: "uppercase" }}>
              {data.orgName}
            </Heading>
          </Section>
          <Section style={{ padding: "24px 32px" }}>{children}</Section>
          <Hr style={{ borderColor: brand.border, margin: 0 }} />
          <Section style={{ padding: "16px 32px" }}>
            <Text style={{ color: brand.muted, fontSize: 12, margin: 0 }}>
              {data.orgName} · {data.orgAddress} · {data.orgEmail}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

/** The donation details table, identical in the receipt and the admin notice. */
export function ReceiptTable({ data }: { data: ReceiptData }) {
  return (
    <Section style={{ backgroundColor: brand.soft, borderRadius: 12, padding: "8px 20px" }}>
      {receiptRows(data).map(([label, value]) => (
        <Text key={label} style={{ fontSize: 14, margin: "10px 0", color: brand.ink }}>
          <span style={{ color: brand.muted }}>{label}: </span>
          <strong>{value}</strong>
        </Text>
      ))}
    </Section>
  );
}
