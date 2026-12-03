import { describe, expect, it } from "vitest";
import { judgeMembershipInput } from "@/lib/membership-service";

const valid = { position: "CEO", company: "PT Contoh", phone: "+62 812 0000 0000", consent: true };

describe("judgeMembershipInput", () => {
  it("accepts each allowed position with consent", () => {
    for (const position of ["CEO", "COO", "CFO", "CIO", "CMO", "CTO", "OWNER", "GM"]) {
      expect(judgeMembershipInput({ ...valid, position })).toMatchObject({ kind: "ok", application: { position } });
    }
  });

  it("treats a filled honeypot as a bot before checking anything else", () => {
    expect(judgeMembershipInput({ companyWebsite: "http://spam.example" })).toEqual({ kind: "honeypot" });
    expect(judgeMembershipInput({ ...valid, companyWebsite: "x" })).toEqual({ kind: "honeypot" });
  });

  it("requires consent === true", () => {
    expect(judgeMembershipInput({ ...valid, consent: undefined })).toEqual({ kind: "no_consent" });
    expect(judgeMembershipInput({ ...valid, consent: "true" })).toEqual({ kind: "no_consent" });
  });

  it("rejects any other position, or none", () => {
    for (const position of ["Manager", "ceo", "cfo", "CHRO", "STAFF", "", undefined]) {
      expect(judgeMembershipInput({ ...valid, position })).toEqual({ kind: "invalid" });
    }
  });

  it("enforces the company, phone and message limits", () => {
    expect(judgeMembershipInput({ ...valid, company: "   " })).toEqual({ kind: "invalid" });
    expect(judgeMembershipInput({ ...valid, company: "c".repeat(201) })).toEqual({ kind: "invalid" });
    expect(judgeMembershipInput({ ...valid, company: "c".repeat(200) })).toMatchObject({ kind: "ok" });
    expect(judgeMembershipInput({ ...valid, phone: "" })).toEqual({ kind: "invalid" });
    expect(judgeMembershipInput({ ...valid, phone: "1".repeat(41) })).toEqual({ kind: "invalid" });
    expect(judgeMembershipInput({ ...valid, message: "m".repeat(2001) })).toEqual({ kind: "invalid" });
  });

  it("ignores a submitted name and email: the applicant is the account", () => {
    const verdict = judgeMembershipInput({ ...valid, name: "Someone Else", email: "else@example.com" });
    expect(verdict.kind).toBe("ok");
    if (verdict.kind !== "ok") return;
    expect(verdict.application).not.toHaveProperty("name");
    expect(verdict.application).not.toHaveProperty("email");
  });

  it("rejects non-objects", () => {
    expect(judgeMembershipInput(null)).toEqual({ kind: "invalid" });
    expect(judgeMembershipInput("apply")).toEqual({ kind: "invalid" });
  });
});
