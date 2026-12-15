"use client";

import { ReportView } from "@/components/ReportView";
import { useDesk } from "@/app/providers";

export default function ReportPage() {
  const { families, getMonthlyReport } = useDesk();

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Monthly Report</h1>
        <p className="muted">
          View monthly distribution totals, stock usage, unserved eligible families, and export CSV.
        </p>
      </div>

      <ReportView families={families} getMonthlyReport={getMonthlyReport} />
    </div>
  );
}
