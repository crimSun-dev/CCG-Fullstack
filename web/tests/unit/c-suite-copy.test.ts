import { describe, expect, it } from "vitest";
import * as copy from "@/content/c-suite-copy";
import * as membership from "@/content/c-suite-membership-copy";
import { FORMER } from "../former-names";

// Every string the C-Suite pages can show from the copy module.
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}
const text = strings(copy).join("\n");

describe("C-Suite copy (from the two programme decks only)", () => {
  it("runs the agenda from 07:00 Registration to 17:30 Closing, labelled as a draft", () => {
    const { items, draft } = copy.C_SUITE_AGENDA;
    expect(items).toHaveLength(8);
    expect(items[0]).toEqual({ stop: "01", time: "07:00", item: "Registration & welcome coffee" });
    expect(items.at(-1)).toEqual({ stop: "08", time: "17:30", item: "Clubhouse networking & closing" });
    expect(items.map((i) => i.time)).toEqual(["07:00", "08:00", "10:00", "10:30", "12:00", "13:00", "13:30", "17:30"]);
    expect(draft).toMatch(/^Draft timing/);
  });

  it("has the three pillars, the four values, and the three masterclass steps", () => {
    expect(copy.C_SUITE_CLUB.pillars.map((p) => p.title)).toEqual(["Learn", "Connect", "Play"]);
    expect(copy.C_SUITE_VALUE.items).toHaveLength(4);
    expect(copy.C_SUITE_MASTERCLASS.steps.map((s) => s.title)).toEqual(["Frame", "Explore", "Apply"]);
    expect(copy.C_SUITE_EXPERIENCE.steps.map((s) => s.title)).toEqual(["Invite", "Arrive", "Learn", "Play", "Connect"]);
  });

  it("keeps no name lineup, identity or former name", () => {
    expect(Object.keys(copy)).not.toEqual(expect.arrayContaining(["C_SUITE_IDENTITY"]));
    expect(Object.keys(copy)).not.toEqual(expect.arrayContaining(["C_SUITE_NAMING"]));
    expect(text).not.toMatch(FORMER.pattern);
    expect(text).not.toMatch(/Good Game|holy colors|wordplay|crest/i);
  });

  it("names the offer as the approved deck does: once, as the name, never as Business Training", () => {
    expect(copy.C_SUITE_DESCRIPTION).toBe("C-Suite Business Coaching & Golf, a one-day executive program by CCG.");
    expect(copy.C_SUITE_HERO.line).toBe("A one-day executive program");
    expect("subtitle" in copy.C_SUITE_HERO).toBe(false);
    const inclusions = membership.C_SUITE_MEMBERSHIP.includes.join("\n");
    expect(inclusions).toContain("A monthly session that combines business coaching, golf and networking.");
    for (const t of [copy.C_SUITE_DESCRIPTION, ...Object.values(copy.C_SUITE_HERO), inclusions]) {
      expect(t).not.toMatch(/Business Training \+ Golf|Business Training & Golf|business training/i);
    }
  });

  it("is English only: none of the earlier event deck's Indonesian lines", () => {
    expect(text).not.toMatch(/\b(yang|dan|dengan|dapat|antar|namun|langsung|terasa|sebelum|selama|setelah|Satu hari|Menghadirkan|Topik|Pertemuan|Peluang)\b/);
    for (const key of ["leadId", "draftId"]) expect(JSON.stringify(copy)).not.toContain(key);
    expect(JSON.stringify(copy.C_SUITE_VALUE)).not.toContain("textId");
  });

  it("pins the three lines where the approved deck still says training (design D13)", () => {
    expect(copy.C_SUITE_AGENDA.items[1]).toEqual({ stop: "02", time: "08:00", item: "Business training / masterclass" });
    expect(copy.C_SUITE_EXPERIENCE.touchpoints).toContain("Training materials");
    expect(copy.C_SUITE_OUTCOMES.items.find((o) => o.title === "Engagement")?.text).toBe(
      "Contribution to the training and feedback on its relevance",
    );
    expect(copy.C_SUITE_FIRST_EVENT.title).toBe("The first C-Suite event");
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
