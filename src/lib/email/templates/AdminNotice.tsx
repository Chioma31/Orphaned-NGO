import { Text } from "react-email";
import type { ReceiptData } from "../receipt-data";
import { brand } from "../theme";
import { EmailLayout, ReceiptTable } from "./Layout";

/** Sent to the organisation when a donation succeeds. */
export function AdminNotice({ data, anonymous }: { data: ReceiptData; anonymous: boolean }) {
  return (
    <EmailLayout preview={`New donation: ${data.total} from ${data.donorName}`} data={data}>
      <Text style={{ fontSize: 16, fontWeight: 700, color: brand.ink }}>New donation received</Text>
      <Text style={{ fontSize: 14, color: brand.ink }}>
        {data.donorName} ({data.donorEmail}){anonymous ? " asked to stay anonymous on public pages." : ""}
      </Text>
      <ReceiptTable data={data} />
      <Text style={{ fontSize: 13, color: brand.muted }}>See all donations in the admin panel under Donations.</Text>
    </EmailLayout>
  );
}
