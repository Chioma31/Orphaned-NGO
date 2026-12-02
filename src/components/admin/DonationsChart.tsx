"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brand } from "@/lib/email/theme";

const naira = new Intl.NumberFormat("en-NG", { notation: "compact", maximumFractionDigits: 1 });

export function DonationsChart({ data }: { data: { month: string; amount: number }[] }) {
  return (
    <div style={{ height: 240 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--theme-elevation-100)" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} tickFormatter={(m: string) => m.slice(5)} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => naira.format(v)} width={48} />
          <Tooltip formatter={(v) => `₦${Number(v).toLocaleString("en-NG")}`} />
          <Line type="monotone" dataKey="amount" stroke={brand.primaryDark} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
