"use client";

import { maskCnic, type Family, type Status } from "@/lib/ration-desk";

type FamilyTableProps = {
  families: Family[];
};

const STATUS_LABELS: Record<Status, string> = {
  eligible: "eligible",
  review: "review",
  not_eligible: "not_eligible",
};

export function FamilyTable({ families }: FamilyTableProps) {
  return (
    <section className="card">
      <h2>Registered Families ({families.length})</h2>
      {families.length === 0 ? (
        <p className="muted">No families registered yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>CNIC</th>
                <th>Phone</th>
                <th>Area</th>
                <th>Members</th>
                <th>Income (Rs)</th>
                <th>Disabled Earner</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {families.map((family) => (
                <tr key={family.cnic}>
                  <td>{family.name}</td>
                  <td>{maskCnic(family.cnic)}</td>
                  <td>{family.phone}</td>
                  <td>{family.area}</td>
                  <td>{family.members}</td>
                  <td>{family.income.toLocaleString()}</td>
                  <td>{family.hasDisabledEarner ? "Yes" : "No"}</td>
                  <td>
                    <span className={`badge badge-${family.status}`}>
                      {STATUS_LABELS[family.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
