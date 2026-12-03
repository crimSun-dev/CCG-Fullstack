import { describe, expect, it } from "vitest";
import * as copy from "@/content/c-suite-membership-copy";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}
const text = strings(copy).join("\n");

describe("C-Suite membership copy", () => {
  it("has no price: no plan constant, no currency amount, no billing period", () => {
    expect("C_SUITE_PLAN" in copy).toBe(false);
    const amounts = text.match(/\b(Rp|IDR|USD|US\$)\s?[\d.,]+|[\d.,]+\s?(juta|jt|ribu|rb)\b|\$\s?\d/gi) ?? [];
    expect(amounts).toEqual([]);
    expect(text).not.toMatch(/\bRp\b|per month|price|payment|\b(year|yearly|annual|tahun|per event|discount|diskon)\b/i);
  });

  it("offers the C-suite officers, business owner and GM only (owner, 3 Dec 2026)", () => {
    expect(copy.POSITIONS.map((p) => p.value)).toEqual(["CEO", "COO", "CFO", "CIO", "CMO", "CTO", "OWNER", "GM"]);
    expect(copy.C_SUITE_MEMBERSHIP.eligibility).toBe(
      "Membership is open only to a CEO, COO, CFO, CIO, CMO or CTO, a business owner or a general manager (GM).",
    );
    expect(copy.isPosition("OWNER")).toBe(true);
    expect(copy.isPosition("Manager")).toBe(false);
  });

  it("states the seat limit, and that every sign-up is reviewed (design D7)", () => {
    expect(copy.C_SUITE_MEMBERSHIP.seats).toContain("48");
    expect(copy.C_SUITE_MEMBERSHIP.applyLabel).toBe("Sign up");
    expect(copy.C_SUITE_MEMBERSHIP.join).toBe("Sign up with your CCG account. We review every application and will be in touch.");
  });

  it("names no date, venue or person", () => {
    expect(text).not.toMatch(
      /\b(jan(uary|uari)?|feb(ruary|ruari)?|mar(ch|et)?|apr(il)?|mei|jun[ei]?|jul[iy]?|aug(ust)?|agustus|sep(tember)?|o[ck]t(ober)?|nov(ember)?|de[cs](ember)?)\b/i,
    );
    expect(text).not.toMatch(/\b20\d\d\b/);
    expect(text).not.toMatch(/\b(BSD|Senayan|Sentul|Jakarta|Surabaya|Bali|resort|hotel|country club)\b/i);
    expect(text).not.toMatch(/\b(Sandiaga|Ahok|Song|Rey|Reynold|Kenity|Keniti|Sua)\b/i);
  });
});
