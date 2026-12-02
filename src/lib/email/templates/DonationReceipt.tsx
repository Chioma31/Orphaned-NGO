import { Text } from "react-email";
import type { ReceiptData } from "../receipt-data";
import { brand } from "../theme";
import { EmailLayout, ReceiptTable } from "./Layout";

export function DonationReceipt({ data }: { data: ReceiptData }) {
  return (
    <EmailLayout preview={`Thank you for your donation of ${data.total}`} data={data}>
      <Text style={{ fontSize: 18, fontWeight: 700, color: brand.ink }}>Thank you, {data.donorName}!</Text>
      <Text style={{ fontSize: 15, lineHeight: "24px", color: brand.ink }}>
        Your {data.type.toLowerCase()} donation to {data.orgName} has been received. Your generosity brings care to
        orphaned children, displaced families and survivors of abuse.
      </Text>
      <ReceiptTable data={data} />
      <Text style={{ fontSize: 13, color: brand.muted }}>
        A PDF copy of this receipt is attached. Please keep it for your records.
      </Text>
    </EmailLayout>
  );
}
