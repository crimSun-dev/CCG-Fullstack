import { describe, expect, it } from "vitest";
import * as copy from "@/content/c-suite-membership-copy";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}
const text = strings(copy).join("\n");

describe("GG8 membership copy", () => {
  it("has one plan at Rp 5.000.000 per month", () => {
    expect(copy.C_SUITE_PLAN).toEqual({ code: "gg8-monthly", priceIdr: 5_000_000, priceLabel: "Rp 5.000.000 per month" });
  });

  it("names exactly one currency amount, the monthly price", () => {
    const amounts = text.match(/\b(Rp|IDR|USD|US\$)\s?[\d.,]+|[\d.,]+\s?(juta|jt|ribu|rb)\b|\$\s?\d/gi) ?? [];
    expect(amounts).toEqual(["Rp 5.000.000"]);
    expect(text).not.toMatch(/\b(year|yearly|annual|tahun|per event|discount|diskon)\b/i);
  });

  it("offers CEO, business owner and GM only", () => {
    expect(copy.POSITIONS.map((p) => p.value)).toEqual(["CEO", "OWNER", "GM"]);
    expect(copy.isPosition("OWNER")).toBe(true);
    expect(copy.isPosition("Manager")).toBe(false);
  });

  it("states the seat limit and that the site takes no payment", () => {
    expect(copy.C_SUITE_MEMBERSHIP.seats).toContain("48");
    expect(copy.C_SUITE_MEMBERSHIP.payment).toMatch(/takes no payment/);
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
