"use client";

import { useState } from "react";
import { buildMonthlyReportCsv } from "@/lib/csv";
import {
  AREAS,
  ITEMS,
  maskCnic,
  type Family,
  type Item,
  type MonthlyReport,
} from "@/lib/ration-desk";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type Props = {
  families: Family[];
  getMonthlyReport: (month: string) => MonthlyReport;
};

function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function ReportView({ families, getMonthlyReport }: Props) {
  const [month, setMonth] = useState(currentMonth);

  let report: MonthlyReport | null = null;
  let error: string | null = null;

  try {
    report = getMonthlyReport(month);
  } catch (err) {
    error = err instanceof Error ? err.message : "Invalid month";
  }

  function handleDownloadCsv() {
    if (!report) return;
    const csv = buildMonthlyReportCsv(month, report, families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const familyByCnic = new Map(families.map((f) => [f.cnic, f]));

  return (
    <div className="page-stack">
      <section className="card report-controls">
        <label className="field">
          <span>Month</span>
          <input
            type="month"
            required
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </label>

        <button
          type="button"
          className="btn-primary"
          onClick={handleDownloadCsv}
          disabled={!report}
        >
          Download CSV
        </button>
      </section>

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      {report && (
        <>
          <div className="report-grid">
            <section className="card">
              <p className="muted">Families Served ({month})</p>
              <p className="report-stat">{report.familiesServed}</p>
            </section>
            <section className="card">
              <p className="muted">Eligible Families Not Served</p>
              <p className="report-stat">{report.notServed.length}</p>
            </section>
          </div>

          <div className="report-grid">
            <section className="card">
              <h2>By Area</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Area</th>
                      <th>Families Served</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AREAS.map((area) => (
                      <tr key={area}>
                        <td>{area}</td>
                        <td>{report.byArea[area]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <h2>Stock Used</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Quantity Used</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ITEMS.map((item) => (
                      <tr key={item}>
                        <td>{item}</td>
                        <td>
                          {report.stockUsed[item]} {ITEM_UNITS[item]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="card">
            <h2>Eligible Families Not Served ({report.notServed.length})</h2>
            {report.notServed.length === 0 ? (
              <p className="muted">All eligible families were served in {month}.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>CNIC</th>
                      <th>Area</th>
                      <th>Members</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.notServed.map((cnic) => {
                      const family = familyByCnic.get(cnic);
                      return (
                        <tr key={cnic}>
                          <td>{family?.name ?? "-"}</td>
                          <td>{maskCnic(cnic)}</td>
                          <td>{family?.area ?? "-"}</td>
                          <td>{family?.members ?? "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
