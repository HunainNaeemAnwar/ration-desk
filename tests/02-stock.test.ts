import { describe, expect, it } from "vitest";
import { ITEMS, createRationDesk } from "../lib/ration-desk";

describe("02 Stock: inventory, validation, and low-stock warnings", () => {
  it("R11-a: initial stock starts at 0 for all 5 items", () => {
    const desk = createRationDesk();
    const stock = desk.getStock();

    expect(Object.keys(stock).sort()).toEqual([...ITEMS].sort());
    expect(stock).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-a: adding valid stock updates that item and accumulates across calls", () => {
    const desk = createRationDesk();

    expect(desk.addStock("flour", 100)).toEqual({ ok: true });
    expect(desk.addStock("flour", 150)).toEqual({ ok: true });
    expect(desk.addStock("oil", 50)).toEqual({ ok: true });

    expect(desk.getStock()).toEqual({
      flour: 250,
      rice: 0,
      sugar: 0,
      oil: 50,
      daal: 0,
    });
  });

  it("R12-b: unknown item name is refused without changing stock", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 200);

    const res = desk.addStock("salt", 25);
    expect(res).toEqual({ ok: false, error: "Choose an item from the list" });
    expect(desk.getStock().flour).toBe(200);
  });

  it("R12-c: non-positive or non-integer quantity is refused without changing stock", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 100);

    for (const badQty of [0, -10, 2.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      const res = desk.addStock("rice", badQty);
      expect(res).toEqual({
        ok: false,
        error: "Quantity must be a whole number above 0",
      });
    }

    expect(desk.getStock().rice).toBe(100);
  });

  it("R14-a: flour and rice are low below 200, and not low at 200 or above", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 199);
    desk.addStock("rice", 200);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 100);

    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-b: sugar, oil, and daal are low below 100, and not low at 100 or above", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 200);
    desk.addStock("rice", 200);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 99);
    // daal stays at 0

    expect(desk.getLowStockItems()).toEqual(["oil", "daal"]);
  });

  it("R14-c: returns empty array when all items meet or exceed their thresholds", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 200);
    desk.addStock("rice", 200);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 100);

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R15-a & Edge: getStock returns an isolated copy and negative saved stock defaults to 0", () => {
    const desk = createRationDesk({
      version: 1,
      families: [],
      stock: { flour: -5, rice: 250, sugar: 10.5, oil: 100, daal: -1 },
      distributions: [],
      nextSlip: 1,
    });

    const stock = desk.getStock();
    expect(stock).toEqual({
      flour: 0,
      rice: 250,
      sugar: 0,
      oil: 100,
      daal: 0,
    });

    // Mutating returned object must not affect stored state
    stock.rice = 9999;
    expect(desk.getStock().rice).toBe(250);
  });

  it("Edge: stock persists through getData and createRationDesk(saved)", () => {
    const desk1 = createRationDesk();
    desk1.addStock("flour", 300);
    desk1.addStock("daal", 120);

    const desk2 = createRationDesk(desk1.getData());
    expect(desk2.getStock()).toEqual({
      flour: 300,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 120,
    });
    expect(desk2.getLowStockItems()).toEqual(["rice", "sugar", "oil"]);
  });
});
