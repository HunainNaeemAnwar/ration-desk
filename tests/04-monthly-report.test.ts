import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type Family } from "../lib/ration-desk";
import { buildMonthlyReportCsv } from "../lib/csv";

function setupDeskForReport() {
  const desk = createRationDesk();
  desk.addStock("flour", 500);
  desk.addStock("rice", 500);
  desk.addStock("sugar", 200);
  desk.addStock("oil", 200);
  desk.addStock("daal", 200);

  // Eligible, served in 2026-12 (Small package: Korangi)
  desk.registerFamily({
    name: "Tariq Mahmood",
    cnic: "42101-1111111-1",
    phone: "03001111111",
    area: "Korangi",
    members: 4,
    income: 20000,
  });

  // Eligible, served in 2026-12 (Large package: Orangi)
  desk.registerFamily({
    name: "Bilal Ahmed",
    cnic: "42101-2222222-2",
    phone: "03002222222",
    area: "Orangi",
    members: 6,
    income: 25000,
  });

  // Eligible, NOT served in 2026-12 (served in 2026-11 instead)
  desk.registerFamily({
    name: "Saima Bibi",
    cnic: "42101-3333333-3",
    phone: "03003333333",
    area: "Lyari",
    members: 3,
    income: 18000,
  });

  // Eligible, never served
  desk.registerFamily({
    name: "Farhan Ali",
    cnic: "42101-4444444-4",
    phone: "03004444444",
    area: "Malir",
    members: 5,
    income: 30000,
  });

  // Ineligible (income > 35000), must NOT appear in notServed
  desk.registerFamily({
    name: "Zainab Raza",
    cnic: "42101-5555555-5",
    phone: "03005555555",
    area: "Naya Nazimabad",
    members: 3,
    income: 45000,
  });

  desk.distribute("42101-3333333-3", "2026-11-20");
  desk.distribute("42101-1111111-1", "2026-12-05");
  desk.distribute("42101-2222222-2", "2026-12-10");

  return desk;
}

describe("04 Monthly Report: summary, areas, stock used, not served, and CSV", () => {
  it("R22: counts familiesServed only for the requested month", () => {
    const desk = setupDeskForReport();
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
    expect(desk.getMonthlyReport("2026-11").familiesServed).toBe(1);
  });

  it("R23: returns byArea with every area included (0 when unserved)", () => {
    const desk = setupDeskForReport();
    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 1,
      Korangi: 1,
      Lyari: 0,
      Malir: 0,
    });
  });

  it("R24: calculates stockUsed for every item across Small and Large packages", () => {
    const desk = setupDeskForReport();
    // Small (10,5,2,2,2) + Large (20,10,4,4,4) = (30,15,6,6,6)
    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R25: lists eligible unserved families in registration order and excludes ineligible families", () => {
    const desk = setupDeskForReport();
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
      "42101-3333333-3",
      "42101-4444444-4",
    ]);
  });

  it("handles a valid month with zero distributions", () => {
    const desk = setupDeskForReport();
    expect(desk.getMonthlyReport("2026-01")).toEqual({
      familiesServed: 0,
      byArea: {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      },
      stockUsed: {
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      },
      notServed: [
        "42101-1111111-1",
        "42101-2222222-2",
        "42101-3333333-3",
        "42101-4444444-4",
      ],
    });
  });

  it("throws an error when month format is invalid", () => {
    const desk = setupDeskForReport();
    expect(() => desk.getMonthlyReport("")).toThrow();
    expect(() => desk.getMonthlyReport("2026-13")).toThrow();
    expect(() => desk.getMonthlyReport("2026-00")).toThrow();
    expect(() => desk.getMonthlyReport("12-2026")).toThrow();
    expect(() => desk.getMonthlyReport("invalid")).toThrow();
  });

  it("R26 / Section 8: buildMonthlyReportCsv exports report sections and masks all CNICs", () => {
    const desk = setupDeskForReport();
    const report = desk.getMonthlyReport("2026-12");
    const families = (desk.getData() as { families: Family[] }).families;
    const csv = buildMonthlyReportCsv("2026-12", report, families);

    expect(csv).toContain("2026-12");
    expect(csv).toContain("Families Served,2");
    expect(csv).toContain("Korangi,1");
    expect(csv).toContain("Naya Nazimabad,0");
    expect(csv).toContain("flour,30");
    expect(csv).toContain("Saima Bibi");
    expect(csv).toContain("Farhan Ali");
    expect(csv).toContain(maskCnic("42101-3333333-3"));
    expect(csv).toContain(maskCnic("42101-4444444-4"));

    // Never leak full CNICs in CSV
    expect(csv).not.toContain("42101-3333333-3");
    expect(csv).not.toContain("42101-4444444-4");
    expect(csv).not.toContain("42101-1111111-1");
  });
});
