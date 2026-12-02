/** Figures for the admin donations dashboard, computed from successful donations. */

export interface DonationRow {
  amount: number;
  fee?: number | null;
  currency: string;
  email: string;
  paidAt: string;
  cause: string;
}

export interface DonationStats {
  /** NGN totals in kobo. */
  thisMonth: number;
  thisYear: number;
  allTime: number;
  /** USD all-time total in cents (shown separately, never mixed with NGN). */
  usdAllTime: number;
  donors: number;
  /** Last 12 months, oldest first: NGN raised per month in naira (for the chart). */
  byMonth: { month: string; amount: number }[];
  topCauses: { cause: string; amount: number }[];
}

const monthKey = (date: Date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

export function donationStats(rows: DonationRow[], now = new Date()): DonationStats {
  const months = Array.from({ length: 12 }, (_, i) =>
    monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1))),
  );
  const byMonth = new Map(months.map((m) => [m, 0]));
  const byCause = new Map<string, number>();
  const stats = { thisMonth: 0, thisYear: 0, allTime: 0, usdAllTime: 0 };

  for (const row of rows) {
    if (row.currency !== "NGN") {
      if (row.currency === "USD") stats.usdAllTime += row.amount;
      continue;
    }
    const paid = new Date(row.paidAt);
    const key = monthKey(paid);
    stats.allTime += row.amount;
    if (paid.getUTCFullYear() === now.getUTCFullYear()) stats.thisYear += row.amount;
    if (key === monthKey(now)) stats.thisMonth += row.amount;
    if (byMonth.has(key)) byMonth.set(key, (byMonth.get(key) ?? 0) + row.amount);
    byCause.set(row.cause, (byCause.get(row.cause) ?? 0) + row.amount);
  }

  return {
    ...stats,
    donors: new Set(rows.map((row) => row.email.toLowerCase())).size,
    byMonth: months.map((month) => ({ month, amount: (byMonth.get(month) ?? 0) / 100 })),
    topCauses: [...byCause]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([cause, amount]) => ({ cause, amount })),
  };
}
