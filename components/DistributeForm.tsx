"use client";

import { useState, type FormEvent } from "react";
import { maskCnic, type Family, type Item, type Result } from "@/lib/ration-desk";

type DistributeResult = {
  slip: string;
  date: string;
  cnic: string;
  familyName: string;
  package: Record<Item, number>;
};

type DistributeFormProps = {
  families: Family[];
  onDistribute: (
    cnic: string,
    date: string,
  ) => Result<{ slip: string; package: Record<Item, number> }>;
};

function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DistributeForm({ families, onDistribute }: DistributeFormProps) {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState(getTodayDate);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<DistributeResult | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setReceipt(null);

    const trimmedCnic = cnic.trim();
    const res = onDistribute(trimmedCnic, date);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    const family = families.find((f) => f.cnic === trimmedCnic);
    setReceipt({
      slip: res.slip,
      date,
      cnic: trimmedCnic,
      familyName: family ? family.name : "Registered Family",
      package: res.package,
    });
    setCnic("");
  }

  return (
    <section className="card">
      <h2>Give Ration</h2>
      <form onSubmit={handleSubmit} className="family-form">
        <div className="form-grid">
          <label className="field">
            <span>Family CNIC</span>
            <input
              type="text"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              placeholder="42101-1234567-1"
              required
            />
          </label>

          <label className="field">
            <span>Distribution Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Give Ration
          </button>
        </div>

        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}

        {receipt && (
          <div className="slip-card" role="status">
            <div className="slip-header">
              <strong>Ration Issued</strong>
              <span className="badge badge-eligible">{receipt.slip}</span>
            </div>
            <p className="slip-meta">
              {receipt.familyName} ({maskCnic(receipt.cnic)}) &bull; {receipt.date}
            </p>
            <div className="slip-grid">
              <span>Flour: {receipt.package.flour} kg</span>
              <span>Rice: {receipt.package.rice} kg</span>
              <span>Sugar: {receipt.package.sugar} kg</span>
              <span>Oil: {receipt.package.oil} litres</span>
              <span>Daal: {receipt.package.daal} kg</span>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
