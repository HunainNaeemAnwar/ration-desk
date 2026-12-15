import { describe, expect, it } from "vitest";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type FamilyInput,
} from "../lib/ration-desk";

function makeFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Tariq Mahmood",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 24000,
    ...overrides,
  };
}

describe("01 Families: registration, eligibility, and masking", () => {
  it("R1-a: empty or whitespace-only name is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ name: "   " }));

    expect(res).toEqual({ ok: false, error: "Name is required" });
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R1 edge: trims leading and trailing spaces from name before saving", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ name: "  Tariq Mahmood  " }));

    expect(res).toEqual({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Tariq Mahmood");
  });

  it("R2-a: invalid CNIC format is refused", () => {
    const desk = createRationDesk();

    for (const badCnic of ["4210112345671", "4210-1234567-1", "42101-1234567-12", "abcde-1234567-1"]) {
      const res = desk.registerFamily(makeFamily({ cnic: badCnic }));
      expect(res).toEqual({
        ok: false,
        error: "CNIC must look like 42101-1234567-1",
      });
    }
  });

  it("R3-a: invalid phone format is refused", () => {
    const desk = createRationDesk();

    for (const badPhone of ["02131234567", "0300123456", "030012345678", "0300-1234567"]) {
      const res = desk.registerFamily(makeFamily({ phone: badPhone }));
      expect(res).toEqual({
        ok: false,
        error: "Phone must be 11 digits and start with 03",
      });
    }
  });

  it("R4-a: area outside allowed list is refused; all 5 areas are accepted", () => {
    const desk = createRationDesk();
    const bad = desk.registerFamily(makeFamily({ area: "Gulshan" }));
    expect(bad).toEqual({ ok: false, error: "Choose an area from the list" });

    AREAS.forEach((area, i) => {
      const res = desk.registerFamily(
        makeFamily({
          cnic: `42101-123456${i}-1`,
          area,
        }),
      );
      expect(res.ok).toBe(true);
    });
  });

  it("R5-a: invalid members (0, 21, 3.5, NaN) refused; 1 and 20 accepted", () => {
    const desk = createRationDesk();

    for (const badMembers of [0, -1, 21, 3.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      const res = desk.registerFamily(makeFamily({ members: badMembers }));
      expect(res).toEqual({
        ok: false,
        error: "Family members must be a whole number from 1 to 20",
      });
    }

    expect(
      desk.registerFamily(
        makeFamily({
          cnic: "42101-0000001-1",
          members: 1,
          income: 5000,
          hasDisabledEarner: true,
        }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    expect(
      desk.registerFamily(makeFamily({ cnic: "42101-0000002-1", members: 20, income: 160000 })),
    ).toEqual({ ok: true, status: "eligible" });
  });

  it("R6-a: invalid income (-500, 1200.5, Infinity, NaN) refused", () => {
    const desk = createRationDesk();

    for (const badIncome of [-500, 1200.5, Number.POSITIVE_INFINITY, Number.NaN]) {
      const res = desk.registerFamily(makeFamily({ income: badIncome }));
      expect(res).toEqual({
        ok: false,
        error: "Income must be a whole number of rupees",
      });
    }
  });

  it("R6-b: income below 10,000 without disabled earner is refused without saving", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(
      makeFamily({ cnic: "42101-9000001-1", income: 9999 }),
    );
    expect(res).toEqual({
      ok: false,
      error: "Minimum income is Rs 10,000 unless the earner has a disability",
    });
    expect(desk.getFamily("42101-9000001-1")).toBeUndefined();
    expect(desk.getData()).toMatchObject({ families: [] });
  });

  it("R6-c: income below 10,000 with disabled earner is accepted and eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(
      makeFamily({
        cnic: "42101-9000002-1",
        members: 4,
        income: 5000,
        hasDisabledEarner: true,
      }),
    );
    expect(res).toEqual({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-9000002-1")?.hasDisabledEarner).toBe(true);
  });

  it("R7-a: duplicate CNIC is refused without overwriting existing record", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily(makeFamily({ name: "Tariq Mahmood", income: 20000 }));
    expect(first).toEqual({ ok: true, status: "eligible" });

    const duplicate = desk.registerFamily(
      makeFamily({ name: "Sadia Bibi", income: 90000 }),
    );
    expect(duplicate).toEqual({
      ok: false,
      error: "This CNIC is already registered",
    });

    const stored = desk.getFamily("42101-1234567-1");
    expect(stored?.name).toBe("Tariq Mahmood");
    expect(stored?.income).toBe(20000);
    expect(stored?.status).toBe("eligible");
  });

  it("R8-a..d & edge: eligibility boundaries (0, 8000, 8001, 12000, 12001, non-integer)", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({
          cnic: "42101-1000001-1",
          members: 4,
          income: 0,
          hasDisabledEarner: true,
        }),
      ),
    ).toEqual({ ok: true, status: "eligible" });

    expect(
      desk.registerFamily(makeFamily({ cnic: "42101-1000002-1", members: 4, income: 32000 })),
    ).toEqual({ ok: true, status: "eligible" });

    expect(
      desk.registerFamily(makeFamily({ cnic: "42101-1000003-1", members: 4, income: 32004 })),
    ).toEqual({ ok: true, status: "review" });

    expect(
      desk.registerFamily(makeFamily({ cnic: "42101-1000004-1", members: 3, income: 24001 })),
    ).toEqual({ ok: true, status: "review" });

    expect(
      desk.registerFamily(makeFamily({ cnic: "42101-1000005-1", members: 3, income: 25000 })),
    ).toEqual({ ok: true, status: "review" });

    expect(
      desk.registerFamily(makeFamily({ cnic: "42101-1000006-1", members: 1, income: 12000 })),
    ).toEqual({ ok: true, status: "review" });

    expect(
      desk.registerFamily(makeFamily({ cnic: "42101-1000007-1", members: 1, income: 12001 })),
    ).toEqual({ ok: true, status: "not_eligible" });
  });

  it("R9-a: maskCnic hides the middle 7 digits", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: failed registration does not increase saved family count", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(makeFamily()).ok).toBe(true);

    const invalid = desk.registerFamily(
      makeFamily({ cnic: "42101-7654321-1", name: "   " }),
    );
    expect(invalid.ok).toBe(false);
    expect(desk.getFamily("42101-7654321-1")).toBeUndefined();

    const data = desk.getData() as { families: unknown[] };
    expect(data.families).toHaveLength(1);
  });

  it("Edge: rejects missing/non-text string fields without crashing or saving", () => {
    const desk = createRationDesk();
    const badInput = {
      name: null,
      cnic: undefined,
      phone: 3001234567,
      area: "Orangi",
      members: 4,
      income: 20000,
    } as unknown as FamilyInput;

    const res = desk.registerFamily(badInput);
    expect(res.ok).toBe(false);
    expect((desk.getData() as { families: unknown[] }).families).toHaveLength(0);
  });

  it("Edge: getFamily & getData return isolated copies and separate desks do not share state", () => {
    const deskA = createRationDesk();
    const deskB = createRationDesk();

    deskA.registerFamily(makeFamily({ income: 60000 }));
    expect(deskB.getFamily("42101-1234567-1")).toBeUndefined();

    const copy = deskA.getFamily("42101-1234567-1");
    expect(copy?.status).toBe("not_eligible");
    if (copy) {
      copy.status = "eligible";
      copy.name = "Tampered";
    }

    const freshRead = deskA.getFamily("42101-1234567-1");
    expect(freshRead?.status).toBe("not_eligible");
    expect(freshRead?.name).toBe("Tariq Mahmood");
  });

  it("Edge: createRationDesk restores valid saved data and ignores corrupted saved data", () => {
    const desk1 = createRationDesk();
    desk1.registerFamily(makeFamily());

    const desk2 = createRationDesk(desk1.getData());
    expect(desk2.getFamily("42101-1234567-1")?.name).toBe("Tariq Mahmood");

    for (const corrupt of [null, "not-an-object", 123, { families: "bad" }, { families: [{ bad: true }] }]) {
      const safeDesk = createRationDesk(corrupt);
      expect((safeDesk.getData() as { families: unknown[] }).families).toEqual([]);
    }
  });
});
