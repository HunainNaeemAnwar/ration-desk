"use client";

import type { DistributionEntry } from "@/app/providers";
import { maskCnic, type Family } from "@/lib/ration-desk";

type DistributionTableProps = {
  distributions: DistributionEntry[];
  families: Family[];
};

export function DistributionTable({ distributions, families }: DistributionTableProps) {
  const familyByCnic = new Map(families.map((f) => [f.cnic, f]));
  const rows = [...distributions].reverse();

  return (
    <section className="card">
      <h2>Distributions ({distributions.length})</h2>
      {rows.length === 0 ? (
        <p className="empty-state">No rations distributed yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Slip</th>
                <th>Date</th>
                <th>Family</th>
                <th>CNIC</th>
                <th>Area</th>
                <th>Package</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry) => {
                const family = familyByCnic.get(entry.cnic);
                const sizeLabel =
                  entry.package.flour >= 30
                    ? "Extra Large"
                    : entry.package.flour >= 20
                      ? "Large"
                      : "Small";
                return (
                  <tr key={entry.slip}>
                    <td>
                      <strong>{entry.slip}</strong>
                    </td>
                    <td>{entry.date}</td>
                    <td>{family ? family.name : "-"}</td>
                    <td>{maskCnic(entry.cnic)}</td>
                    <td>{family ? family.area : "-"}</td>
                    <td>{sizeLabel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
