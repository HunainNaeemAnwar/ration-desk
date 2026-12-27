"use client";

import { ITEMS, type Item } from "@/lib/ration-desk";

type StockTableProps = {
  stock: Record<Item, number>;
  lowStockItems: Item[];
};

const ITEM_INFO: Record<
  Item,
  {
    label: string;
    unit: string;
    threshold: number;
    small: number;
    large: number;
    extraLarge: number;
  }
> = {
  flour: { label: "Flour", unit: "kg", threshold: 200, small: 10, large: 20, extraLarge: 30 },
  rice: { label: "Rice", unit: "kg", threshold: 200, small: 5, large: 10, extraLarge: 15 },
  sugar: { label: "Sugar", unit: "kg", threshold: 100, small: 2, large: 4, extraLarge: 6 },
  oil: { label: "Oil", unit: "litres", threshold: 100, small: 2, large: 4, extraLarge: 6 },
  daal: { label: "Daal", unit: "kg", threshold: 100, small: 2, large: 4, extraLarge: 6 },
};

export function StockTable({ stock, lowStockItems }: StockTableProps) {
  const lowSet = new Set<Item>(lowStockItems);

  return (
    <>
      {lowStockItems.length > 0 && (
        <div className="alert alert-warning" role="status">
          Low stock warning:{" "}
          {lowStockItems.map((item) => ITEM_INFO[item].label).join(", ")}
        </div>
      )}

      <section className="card">
        <h2>Current Stock</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit</th>
                <th>Available</th>
                <th>Low Below</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => {
                const info = ITEM_INFO[item];
                const isLow = lowSet.has(item);
                return (
                  <tr key={item}>
                    <td>{info.label}</td>
                    <td>{info.unit}</td>
                    <td>{stock[item].toLocaleString()}</td>
                    <td>{info.threshold}</td>
                    <td>
                      <span className={`badge ${isLow ? "badge-low" : "badge-ok"}`}>
                        {isLow ? "low" : "ok"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Ration Package Sizes</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit</th>
                <th>Small (1–4 members)</th>
                <th>Large (5–7 members)</th>
                <th>Extra Large (8+ members)</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => {
                const info = ITEM_INFO[item];
                return (
                  <tr key={item}>
                    <td>{info.label}</td>
                    <td>{info.unit}</td>
                    <td>{info.small}</td>
                    <td>{info.large}</td>
                    <td>{info.extraLarge}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
