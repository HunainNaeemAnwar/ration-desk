"use client";

import Link from "next/link";
import { useDesk } from "@/app/providers";
import { ITEMS, maskCnic, type Item } from "@/lib/ration-desk";

const ITEM_LABELS: Record<Item, { name: string; unit: string }> = {
  flour: { name: "Flour", unit: "kg" },
  rice: { name: "Rice", unit: "kg" },
  sugar: { name: "Sugar", unit: "kg" },
  oil: { name: "Oil", unit: "L" },
  daal: { name: "Daal", unit: "kg" },
};

export default function Home() {
  const { families, stock, lowStockItems, distributions } = useDesk();

  const eligibleCount = families.filter((f) => f.status === "eligible").length;
  const reviewCount = families.filter((f) => f.status === "review").length;
  const totalStockUnits = ITEMS.reduce((sum, item) => sum + stock[item], 0);
  const latestDistribution =
    distributions.length > 0 ? distributions[distributions.length - 1] : null;

  return (
    <main className="page-stack">
      <section className="hero-ledger">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span
              className={
                lowStockItems.length > 0 ? "status-dot status-dot-warn" : "status-dot"
              }
              aria-hidden="true"
            />
            {lowStockItems.length > 0
              ? `${lowStockItems.length} item${lowStockItems.length > 1 ? "s" : ""} running low`
              : "Desk ready for distribution"}
          </div>
          <h1>Monthly Ration Desk</h1>
          <p className="hero-desc">
            Register families, track 5 staple commodities, issue monthly ration slips, and
            export area-wise reports.
          </p>
        </div>
        <div className="hero-actions">
          <Link href="/distribute" className="btn-primary btn-link">
            Issue Ration
          </Link>
          <Link href="/families" className="btn-secondary btn-link">
            Register Family
          </Link>
        </div>
      </section>

      {lowStockItems.length > 0 && (
        <div className="alert alert-warning" role="status">
          Low stock alert: {lowStockItems.map((i) => ITEM_LABELS[i].name).join(", ")} — restock
          before distribution day.
        </div>
      )}

      <section className="kpi-grid" aria-label="Desk summary">
        <div className="kpi-card">
          <span className="kpi-label">Registered Families</span>
          <strong className="kpi-value">{families.length}</strong>
          <span className="kpi-meta">{eligibleCount} eligible</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Supervisor Review</span>
          <strong className="kpi-value">{reviewCount}</strong>
          <span className="kpi-meta">Rs 8k–12k / person</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Total Stock</span>
          <strong className="kpi-value">{totalStockUnits}</strong>
          <span className="kpi-meta">{lowStockItems.length} low-stock alerts</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Slips Issued</span>
          <strong className="kpi-value">{distributions.length}</strong>
          <span className="kpi-meta">
            {latestDistribution ? `Latest: ${latestDistribution.slip}` : "No slips yet"}
          </span>
        </div>
      </section>

      <section className="station-grid" aria-label="Desk stations">
        <Link href="/families" className="station-card">
          <div className="station-top">
            <span className="station-tag">01 · Families</span>
            <span className="station-arrow" aria-hidden="true">
              →
            </span>
          </div>
          <h2>Family Registration</h2>
          <p className="muted">
            Verify CNIC, phone, area, members, and monthly income eligibility.
          </p>
          <span className="station-foot">{families.length} registered</span>
        </Link>

        <Link href="/stock" className="station-card">
          <div className="station-top">
            <span className="station-tag">02 · Stock</span>
            <span className="station-arrow" aria-hidden="true">
              →
            </span>
          </div>
          <h2>Inventory &amp; Packages</h2>
          <p className="muted">
            Add flour, rice, sugar, oil, and daal. Monitor low-stock thresholds.
          </p>
          <span className="station-foot">
            Small (1–4) · Large (5–7) · Extra Large (8+)
          </span>
        </Link>

        <Link href="/distribute" className="station-card">
          <div className="station-top">
            <span className="station-tag">03 · Distribution Day</span>
            <span className="station-arrow" aria-hidden="true">
              →
            </span>
          </div>
          <h2>Issue Ration Slip</h2>
          <p className="muted">
            Once-a-month check for eligible families with automatic stock deduction.
          </p>
          <span className="station-foot">{distributions.length} slips issued</span>
        </Link>

        <Link href="/report" className="station-card">
          <div className="station-top">
            <span className="station-tag">04 · Monthly Report</span>
            <span className="station-arrow" aria-hidden="true">
              →
            </span>
          </div>
          <h2>Summary &amp; CSV Export</h2>
          <p className="muted">
            Area breakdown, stock used, unserved eligible families, and masked CSV.
          </p>
          <span className="station-foot">5 Karachi areas tracked</span>
        </Link>
      </section>

      <section className="home-bottom-grid">
        <div className="card">
          <div className="section-head">
            <h2>Current Stock Snapshot</h2>
            <Link href="/stock" className="text-link">
              Manage stock
            </Link>
          </div>
          <div className="stock-pills">
            {ITEMS.map((item) => {
              const isLow = lowStockItems.includes(item);
              return (
                <div
                  key={item}
                  className={isLow ? "stock-pill stock-pill-low" : "stock-pill"}
                >
                  <span className="stock-pill-name">{ITEM_LABELS[item].name}</span>
                  <strong className="stock-pill-qty">
                    {stock[item]} {ITEM_LABELS[item].unit}
                  </strong>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="section-head">
            <h2>Latest Distribution</h2>
            <Link href="/distribute" className="text-link">
              Open desk
            </Link>
          </div>
          {latestDistribution ? (
            <div className="slip-card">
              <div className="slip-header">
                <strong>{latestDistribution.slip}</strong>
                <span>{latestDistribution.date}</span>
              </div>
              <p className="slip-meta">
                CNIC: <span className="mono">{maskCnic(latestDistribution.cnic)}</span>
              </p>
              <div className="slip-grid">
                <span>Flour: {latestDistribution.package.flour} kg</span>
                <span>Rice: {latestDistribution.package.rice} kg</span>
                <span>Sugar: {latestDistribution.package.sugar} kg</span>
                <span>Oil: {latestDistribution.package.oil} L</span>
                <span>Daal: {latestDistribution.package.daal} kg</span>
              </div>
            </div>
          ) : (
            <p className="muted">
              No ration slips issued yet. Register an eligible family and add stock to begin.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
