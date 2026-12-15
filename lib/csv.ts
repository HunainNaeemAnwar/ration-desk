import {
  AREAS,
  ITEMS,
  maskCnic,
  type Family,
  type MonthlyReport,
} from "./ration-desk";

function csvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function csvRow(values: readonly (string | number)[]): string {
  return values.map(csvCell).join(",");
}

export function buildMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  families: readonly Family[]
): string {
  const familyByCnic = new Map(families.map((f) => [f.cnic, f]));
  const lines: string[] = [
    csvRow(["Monthly Ration Report", month]),
    csvRow(["Families Served", report.familiesServed]),
    "",
    csvRow(["Area", "Families Served"]),
    ...AREAS.map((area) => csvRow([area, report.byArea[area]])),
    "",
    csvRow(["Item", "Quantity Used"]),
    ...ITEMS.map((item) => csvRow([item, report.stockUsed[item]])),
    "",
    csvRow(["Not Served Eligible Families"]),
    csvRow(["Name", "Masked CNIC", "Area", "Members"]),
    ...report.notServed.map((cnic) => {
      const family = familyByCnic.get(cnic);
      return csvRow([
        family?.name ?? "",
        maskCnic(cnic),
        family?.area ?? "",
        family?.members ?? "",
      ]);
    }),
  ];

  return lines.join("\n");
}
