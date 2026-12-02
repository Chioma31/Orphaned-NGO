import { Document, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import { brand } from "../email/theme";
import { receiptRows, type ReceiptData } from "../email/receipt-data";

const styles = StyleSheet.create({
  page: { padding: 48, fontSize: 11, color: brand.ink, fontFamily: "Helvetica" },
  header: { backgroundColor: brand.primaryDark, color: "#ffffff", padding: 20, borderRadius: 8 },
  org: { fontSize: 16, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  title: { fontSize: 20, fontFamily: "Helvetica-Bold", marginTop: 28, marginBottom: 6 },
  muted: { color: brand.muted },
  table: { marginTop: 20, borderTop: `1 solid ${brand.border}` },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottom: `1 solid ${brand.border}`,
  },
  bold: { fontFamily: "Helvetica-Bold" },
  footer: { position: "absolute", bottom: 40, left: 48, right: 48, color: brand.muted, fontSize: 9 },
});

function ReceiptPdf({ data }: { data: ReceiptData }) {
  return (
    <Document title={`Donation receipt ${data.reference}`} author={data.orgName}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.org}>{data.orgName}</Text>
          <Text>{data.orgAddress}</Text>
        </View>
        <Text style={styles.title}>Donation receipt</Text>
        <Text style={styles.muted}>
          Received with thanks from {data.donorName} ({data.donorEmail})
        </Text>
        <View style={styles.table}>
          {receiptRows(data).map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.muted}>{label}</Text>
              <Text style={styles.bold}>{value}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.footer}>
          {data.orgName} · {data.orgEmail} · {data.siteUrl}
        </Text>
      </Page>
    </Document>
  );
}

export function renderReceiptPdf(data: ReceiptData): Promise<Buffer> {
  return renderToBuffer(<ReceiptPdf data={data} />);
}
