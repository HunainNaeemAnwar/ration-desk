"use client";

import { useState, type FormEvent } from "react";
import { AREAS, type FamilyInput, type Result, type Status } from "@/lib/ration-desk";

type FamilyFormProps = {
  onRegister: (input: FamilyInput) => Result<{ status: Status }>;
};

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Needs Review",
  not_eligible: "Not Eligible",
};

export function FamilyForm({ onRegister }: FamilyFormProps) {
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("4");
  const [income, setIncome] = useState("");
  const [hasDisabledEarner, setHasDisabledEarner] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastStatus, setLastStatus] = useState<Status | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLastStatus(null);

    const parsedMembers = members.trim() === "" ? Number.NaN : Number(members);
    const parsedIncome = income.trim() === "" ? Number.NaN : Number(income);

    const res = onRegister({
      name,
      cnic: cnic.trim(),
      phone: phone.trim(),
      area,
      members: parsedMembers,
      income: parsedIncome,
      hasDisabledEarner,
    });

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setLastStatus(res.status);
    setName("");
    setCnic("");
    setPhone("");
    setArea(AREAS[0]);
    setMembers("4");
    setIncome("");
    setHasDisabledEarner(false);
  }

  return (
    <section className="card">
      <h2>Register Family</h2>
      <form onSubmit={handleSubmit} className="family-form" noValidate>
        <div className="form-grid">
          <label className="field">
            <span>Head Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tariq Mahmood"
            />
          </label>

          <label className="field">
            <span>CNIC</span>
            <input
              type="text"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              placeholder="42101-1234567-1"
            />
          </label>

          <label className="field">
            <span>Phone</span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03001234567"
            />
          </label>

          <label className="field">
            <span>Area</span>
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Family Members (1–20)</span>
            <input
              type="number"
              min={1}
              max={20}
              step={1}
              value={members}
              onChange={(e) => setMembers(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Monthly Income (Rs)</span>
            <input
              type="number"
              min={0}
              step={1}
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              placeholder="24000"
            />
          </label>
        </div>

        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={hasDisabledEarner}
            onChange={(e) => setHasDisabledEarner(e.target.checked)}
          />
          <span>Earner is a person with a disability (exempt from Rs 10,000 minimum)</span>
        </label>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Register Family
          </button>
        </div>

        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}

        {lastStatus && (
          <div className="alert alert-success" role="status">
            <span>Family registered. Status: </span>
            <span className={`badge badge-${lastStatus}`}>
              {STATUS_LABELS[lastStatus]}
            </span>
          </div>
        )}
      </form>
    </section>
  );
}
