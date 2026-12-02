/** "Export CSV" link above the donations list. */
export function DonationsExport() {
  return (
    <div className="donations-export">
      <a href="/api/admin/donations/export" download>
        Export all donations (CSV)
      </a>
    </div>
  );
}
