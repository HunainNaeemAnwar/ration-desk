"use client";

import { useState, type FormEvent } from "react";
import { ITEMS, type Item, type Result } from "@/lib/ration-desk";

type StockFormProps = {
  onAddStock: (item: string, quantity: number) => Result;
};

const ITEM_META: Record<Item, { label: string; unit: string }> = {
  flour: { label: "Flour", unit: "kg" },
  rice: { label: "Rice", unit: "kg" },
  sugar: { label: "Sugar", unit: "kg" },
  oil: { label: "Oil", unit: "litres" },
  daal: { label: "Daal", unit: "kg" },
};

export function StockForm({ onAddStock }: StockFormProps) {
  const [item, setItem] = useState<string>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedQuantity = quantity.trim() === "" ? Number.NaN : Number(quantity);
    const res = onAddStock(item, parsedQuantity);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    const meta = ITEM_META[item as Item];
    setSuccess(`Added ${parsedQuantity} ${meta.unit} of ${meta.label}.`);
    setQuantity("");
  }

  return (
    <section className="card">
      <h2>Add Stock</h2>
      <form onSubmit={handleSubmit} className="family-form" noValidate>
        <div className="form-grid">
          <label className="field">
            <span>Item</span>
            <select value={item} onChange={(e) => setItem(e.target.value)}>
              {ITEMS.map((key) => (
                <option key={key} value={key}>
                  {ITEM_META[key].label} ({ITEM_META[key].unit})
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Quantity ({ITEM_META[item as Item]?.unit ?? "units"})</span>
            <input
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="50"
            />
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Add Stock
          </button>
        </div>

        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="alert alert-success" role="status">
            {success}
          </p>
        )}
      </form>
    </section>
  );
}
