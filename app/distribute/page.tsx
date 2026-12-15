"use client";

import { DistributeForm } from "@/components/DistributeForm";
import { DistributionTable } from "@/components/DistributionTable";
import { useDesk } from "@/app/providers";

export default function DistributePage() {
  const { families, distributions, distribute } = useDesk();

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Distribution Day</h1>
        <p className="muted">
          Verify eligibility by CNIC, deduct the package from stock, and issue a slip number.
        </p>
      </div>

      <DistributeForm families={families} onDistribute={distribute} />
      <DistributionTable distributions={distributions} families={families} />
    </div>
  );
}
