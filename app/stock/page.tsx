"use client";

import { useDesk } from "@/app/providers";
import { StockForm } from "@/components/StockForm";
import { StockTable } from "@/components/StockTable";

export default function StockPage() {
  const { stock, lowStockItems, addStock } = useDesk();

  return (
    <main className="page-stack">
      <div className="page-head">
        <h1>Stock</h1>
        <p className="muted">
          Track incoming ration supplies, check low-stock warnings, and view package sizes.
        </p>
      </div>
      <StockForm onAddStock={addStock} />
      <StockTable stock={stock} lowStockItems={lowStockItems} />
    </main>
  );
}
