import type { ServerProps } from "payload";
import { isFinance } from "@/access";
import { donationStats } from "@/lib/donation-stats";
import { formatDate } from "@/lib/format";
import { formatMoney, type Currency } from "@/lib/payments/money";
import { DonationsChart } from "./DonationsChart";

/** Donations overview at the top of the admin dashboard (finance and super admins only). */
export async function DonationsDashboard({ payload, user }: ServerProps) {
  if (!isFinance(user)) return null;

  const { docs } = await payload.find({
    collection: "donations",
    where: { status: { equals: "successful" } },
    sort: "-payment.paidAt",
    pagination: false,
    depth: 1,
    overrideAccess: true,
  });
  const stats = donationStats(
    docs.map((d) => ({
      amount: d.amount,
      currency: d.currency,
      email: d.email,
      paidAt: d.payment?.paidAt ?? d.createdAt,
      cause: typeof d.cause === "object" && d.cause ? d.cause.title : "Where needed most",
    })),
  );
  const usd = (cents: number) => formatMoney(cents, "USD");

  return (
    <section className="donations-dashboard">
      <h2>Donations</h2>
      <ul className="donations-dashboard__tiles">
        <li>
          <span>This month</span>
          <strong>{usd(stats.thisMonth)}</strong>
        </li>
        <li>
          <span>This year</span>
          <strong>{usd(stats.thisYear)}</strong>
        </li>
        <li>
          <span>All time</span>
          <strong>{usd(stats.allTime)}</strong>
          {stats.ngnAllTime > 0 ? <small>+ {formatMoney(stats.ngnAllTime, "NGN")}</small> : null}
        </li>
        <li>
          <span>Donors</span>
          <strong>{stats.donors}</strong>
        </li>
      </ul>

      <div className="donations-dashboard__grid">
        <div className="donations-dashboard__card">
          <h3>Raised per month ($)</h3>
          <DonationsChart data={stats.byMonth} />
        </div>
        <div className="donations-dashboard__card">
          <h3>Top causes</h3>
          <ol>
            {stats.topCauses.map((row) => (
              <li key={row.cause}>
                <span>{row.cause}</span>
                <strong>{usd(row.amount)}</strong>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="donations-dashboard__card">
        <h3>Latest donations</h3>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Donor</th>
              <th>Amount</th>
              <th>Cause</th>
            </tr>
          </thead>
          <tbody>
            {docs.slice(0, 10).map((d) => (
              <tr key={d.id}>
                <td>{formatDate(d.payment?.paidAt ?? d.createdAt)}</td>
                <td>
                  <a href={`/admin/collections/donations/${d.id}`}>{d.donorName}</a>
                </td>
                <td>{formatMoney(d.amount, d.currency as Currency)}</td>
                <td>{typeof d.cause === "object" && d.cause ? d.cause.title : "Where needed most"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
