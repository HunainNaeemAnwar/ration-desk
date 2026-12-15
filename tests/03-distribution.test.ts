import { describe, expect, it } from "vitest";
import { createRationDesk } from "../lib/ration-desk";

function setupStockedDesk() {
  const desk = createRationDesk();
  desk.addStock("flour", 200);
  desk.addStock("rice", 200);
  desk.addStock("sugar", 100);
  desk.addStock("oil", 100);
  desk.addStock("daal", 100);
  return desk;
}

describe("03 Distribution: eligibility, packages, atomic stock, and slips", () => {
  it("R13-a / R20-a / R21-a: eligible small family (1-4 members) gets Small package, SLIP-0001, and reduces stock", () => {
    const desk = setupStockedDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Korangi",
      members: 4,
      income: 20000,
    });

    const res = desk.distribute("42101-1111111-1", "2026-12-15");
    expect(res).toEqual({
      ok: true,
      slip: "SLIP-0001",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
    expect(desk.getStock()).toEqual({
      flour: 190,
      rice: 195,
      sugar: 98,
      oil: 98,
      daal: 98,
    });
  });

  it("R13-b / R20-a / R21-a: eligible large family (5+ members) gets Large package and sequential SLIP-0002", () => {
    const desk = setupStockedDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Korangi",
      members: 3,
      income: 20000,
    });
    desk.registerFamily({
      name: "Saima Bibi",
      cnic: "42201-2222222-2",
      phone: "03002222222",
      area: "Orangi",
      members: 6,
      income: 30000,
    });

    expect(desk.distribute("42101-1111111-1", "2026-12-15").ok).toBe(true);
    const res = desk.distribute("42201-2222222-2", "2026-12-15");

    expect(res).toEqual({
      ok: true,
      slip: "SLIP-0002",
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
    expect(desk.getStock()).toEqual({
      flour: 170,
      rice: 185,
      sugar: 94,
      oil: 94,
      daal: 94,
    });
  });

  it("R16-a: review family is refused with a clear message and nothing changes", () => {
    const desk = setupStockedDesk();
    desk.registerFamily({
      name: "Bilal Ahmed",
      cnic: "42301-3333333-3",
      phone: "03003333333",
      area: "Lyari",
      members: 4,
      income: 40000, // 10,000 per member -> review
    });

    const res = desk.distribute("42301-3333333-3", "2026-12-15");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.toLowerCase()).toContain("review");
    }
    expect(desk.getStock()).toEqual({
      flour: 200,
      rice: 200,
      sugar: 100,
      oil: 100,
      daal: 100,
    });
  });

  it("R16-b: not_eligible family is refused with a clear message and nothing changes", () => {
    const desk = setupStockedDesk();
    desk.registerFamily({
      name: "Kamran Siddiqui",
      cnic: "42401-4444444-4",
      phone: "03004444444",
      area: "Malir",
      members: 3,
      income: 50000, // > 12,000 per member -> not_eligible
    });

    const res = desk.distribute("42401-4444444-4", "2026-12-15");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.toLowerCase()).toContain("not eligible");
    }
    expect(desk.getStock().flour).toBe(200);
  });

  it("R17-a: unregistered or malformed CNIC is refused", () => {
    const desk = setupStockedDesk();

    const badFormat = desk.distribute("12345", "2026-12-15");
    expect(badFormat).toEqual({
      ok: false,
      error: "CNIC must look like 42101-1234567-1",
    });

    const missing = desk.distribute("42101-9999999-9", "2026-12-15");
    expect(missing).toEqual({
      ok: false,
      error: "No family found with this CNIC",
    });
  });

  it("R18-a / R18-b: same family gets ration only once a month, allowed again next month", () => {
    const desk = setupStockedDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Korangi",
      members: 4,
      income: 20000,
    });

    const first = desk.distribute("42101-1111111-1", "2026-12-02");
    expect(first.ok).toBe(true);

    const repeatSameMonth = desk.distribute("42101-1111111-1", "2026-12-20");
    expect(repeatSameMonth).toEqual({
      ok: false,
      error: "Family already received ration this month",
    });
    expect(desk.getStock().flour).toBe(190);

    const nextMonth = desk.distribute("42101-1111111-1", "2027-01-05");
    expect(nextMonth.ok).toBe(true);
    if (nextMonth.ok) {
      expect(nextMonth.slip).toBe("SLIP-0002");
    }
  });

  it("R19-a: insufficient stock for any item refuses atomically and does not consume slip", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 200);
    desk.addStock("rice", 200);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 1); // Small package needs 2

    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Korangi",
      members: 2,
      income: 10000,
    });

    const failed = desk.distribute("42101-1111111-1", "2026-12-15");
    expect(failed.ok).toBe(false);
    if (!failed.ok) {
      expect(failed.error.toLowerCase()).toContain("daal");
    }
    expect(desk.getStock()).toEqual({
      flour: 200,
      rice: 200,
      sugar: 100,
      oil: 100,
      daal: 1,
    });

    // Restock daal and verify slip counter did not advance
    desk.addStock("daal", 9);
    const retry = desk.distribute("42101-1111111-1", "2026-12-15");
    expect(retry.ok).toBe(true);
    if (retry.ok) {
      expect(retry.slip).toBe("SLIP-0001");
    }
  });

  it("Date-a / Edge: invalid or impossible dates are refused; leap year Feb 29 is allowed", () => {
    const desk = setupStockedDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Korangi",
      members: 2,
      income: 10000,
    });

    for (const badDate of ["", "15-12-2026", "2026-02-29", "2026-13-01", "2026-00-10"]) {
      const res = desk.distribute("42101-1111111-1", badDate);
      expect(res).toEqual({ ok: false, error: "Date must be in YYYY-MM-DD format" });
    }

    const leapOk = desk.distribute("42101-1111111-1", "2024-02-29");
    expect(leapOk.ok).toBe(true);
  });

  it("Persistence: getData() and createRationDesk(saved) preserve distributions and nextSlip", () => {
    const desk1 = setupStockedDesk();
    desk1.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Korangi",
      members: 3,
      income: 15000,
    });
    desk1.registerFamily({
      name: "Saima Bibi",
      cnic: "42201-2222222-2",
      phone: "03002222222",
      area: "Orangi",
      members: 5,
      income: 25000,
    });

    expect(desk1.distribute("42101-1111111-1", "2026-12-15").ok).toBe(true);
    const saved = desk1.getData();

    const desk2 = createRationDesk(saved);
    const dup = desk2.distribute("42101-1111111-1", "2026-12-22");
    expect(dup).toEqual({
      ok: false,
      error: "Family already received ration this month",
    });

    const next = desk2.distribute("42201-2222222-2", "2026-12-16");
    expect(next.ok).toBe(true);
    if (next.ok) {
      expect(next.slip).toBe("SLIP-0002");
    }
  });

  it("R13-c / R20-a / R21-a: eligible extra large family (8+ members) gets Extra Large package (30/15/6/6/6) while 7 members gets Large", () => {
    const desk = setupStockedDesk();
    desk.registerFamily({
      name: "Kamran Siddiqui",
      cnic: "42101-7777777-1",
      phone: "03007777771",
      area: "Korangi",
      members: 7,
      income: 30000,
    });
    desk.registerFamily({
      name: "Nadeem Qureshi",
      cnic: "42201-8888888-2",
      phone: "03008888882",
      area: "Orangi",
      members: 8,
      income: 35000,
    });

    const largeRes = desk.distribute("42101-7777777-1", "2026-12-15");
    expect(largeRes).toEqual({
      ok: true,
      slip: "SLIP-0001",
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });

    const xlRes = desk.distribute("42201-8888888-2", "2026-12-15");
    expect(xlRes).toEqual({
      ok: true,
      slip: "SLIP-0002",
      package: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
    });

    expect(desk.getStock()).toEqual({
      flour: 150,
      rice: 175,
      sugar: 90,
      oil: 90,
      daal: 90,
    });
  });

  it("R13-c / R19-a: refuses Extra Large family when stock only covers Large package", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 25); // Enough for Large (20), short for Extra Large (30)
    desk.addStock("rice", 20);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);

    desk.registerFamily({
      name: "Farhan Ali",
      cnic: "42301-9999999-3",
      phone: "03009999993",
      area: "Lyari",
      members: 9,
      income: 40000,
    });

    const res = desk.distribute("42301-9999999-3", "2026-12-15");
    expect(res).toEqual({ ok: false, error: "Not enough flour in stock" });
    expect(desk.getStock().flour).toBe(25);
    expect(desk.getData()).toMatchObject({ nextSlip: 1 });
  });
});
