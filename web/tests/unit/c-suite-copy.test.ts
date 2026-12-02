import { describe, expect, it } from "vitest";
import * as copy from "@/content/c-suite-copy";

// Every string the GG8 pages can show from the copy module.
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}
const text = strings(copy).join("\n");

describe("GG8 copy (from the two programme decks only)", () => {
  it("runs the agenda from 07:00 Registration to 17:30 Closing, labelled as a draft in both decks' words", () => {
    const { items, draft, draftId } = copy.C_SUITE_AGENDA;
    expect(items).toHaveLength(8);
    expect(items[0]).toEqual({ stop: "01", time: "07:00", item: "Registration & welcome coffee" });
    expect(items.at(-1)).toEqual({ stop: "08", time: "17:30", item: "Clubhouse networking & closing" });
    expect(items.map((i) => i.time)).toEqual(["07:00", "08:00", "10:00", "10:30", "12:00", "13:00", "13:30", "17:30"]);
    expect(draft).toMatch(/^Draft timing/);
    expect(draftId).toMatch(/^Draft agenda/);
  });

  it("has the three pillars, the four values, and the three masterclass steps", () => {
    expect(copy.C_SUITE_CLUB.pillars.map((p) => p.title)).toEqual(["Learn", "Connect", "Play"]);
    expect(copy.C_SUITE_VALUE.items).toHaveLength(4);
    expect(copy.C_SUITE_MASTERCLASS.steps.map((s) => s.title)).toEqual(["Frame", "Explore", "Apply"]);
    expect(copy.C_SUITE_EXPERIENCE.steps.map((s) => s.title)).toEqual(["Invite", "Arrive", "Learn", "Play", "Connect"]);
    expect(copy.C_SUITE_IDENTITY.colors.map((c) => c.name)).toEqual(["Gold", "White", "Green"]);
  });

  it("leaves the magazine marketing agent out entirely", () => {
    expect(text).not.toMatch(/\bSWA\b/);
    expect(text).not.toMatch(/magazine|editorial/i);
  });

  it("names no price or currency amount", () => {
    expect(text).not.toMatch(/\b(Rp|IDR|USD|SGD|KRW|EUR)\b|[$€£¥₩]|\d[\d.,]*\s?(rb|ribu|juta|jt|k)\b/i);
    expect(text).not.toMatch(/\b(price|harga|biaya|fee|payment|bayar)\b/i);
  });

  it("names no calendar date", () => {
    const months =
      /\b(jan(uary|uari)?|feb(ruary|ruari)?|mar(ch|et)?|apr(il)?|may|mei|jun(e|i)?|jul(y|i)?|aug(ust)?|agu(stus)?|sep(tember)?|oct(ober)?|okt(ober)?|nov(ember)?|dec(ember)?|des(ember)?)\b/i;
    expect(text).not.toMatch(months);
    expect(text).not.toMatch(/\b20\d\d\b|\b\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?\b/);
    expect(text).not.toMatch(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|senin|selasa|rabu|kamis|jumat|sabtu|minggu)\b/i);
  });

  it("names no venue, course or person", () => {
    // "venue" and "course" appear only as the deck's generic words, never as a named place.
    expect(text).not.toMatch(/\b(golf club|country club|resort|hotel|jakarta|seoul|bali|bsd|pondok|sentul)\b/i);
    expect(text).not.toMatch(/\b(Song|PhD|Dr|Mr|Mrs|Ms|Ibu|Bapak|Pak|Bu)\b\.?/);
    expect(text).not.toMatch(/testimonial|"[^"]+"\s*[—-]/i);
  });
});
