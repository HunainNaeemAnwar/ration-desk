"use client";

import { useDesk } from "@/app/providers";
import { FamilyForm } from "@/components/FamilyForm";
import { FamilyTable } from "@/components/FamilyTable";

export default function FamiliesPage() {
  const { families, registerFamily } = useDesk();

  return (
    <main className="page-stack">
      <div className="page-head">
        <h1>Families</h1>
        <p className="muted">
          Register families, check income-per-person eligibility, and keep CNICs masked.
        </p>
      </div>
      <FamilyForm onRegister={registerFamily} />
      <FamilyTable families={families} />
    </main>
  );
}
