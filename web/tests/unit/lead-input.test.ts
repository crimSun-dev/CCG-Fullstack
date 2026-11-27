import { describe, expect, it } from "vitest";
import { hashIp, judgeGg8Input, judgeLeadInput } from "@/lib/lead-service";

const valid = { name: "Budi", email: "budi@example.com", interest: "group-coaching", consent: true };

describe("judgeLeadInput", () => {
  it("accepts a minimal valid lead", () => {
    expect(judgeLeadInput(valid)).toMatchObject({ kind: "ok" });
  });

  it("requires consent === true, not a truthy string", () => {
    expect(judgeLeadInput({ ...valid, consent: undefined })).toEqual({ kind: "no_consent" });
    expect(judgeLeadInput({ ...valid, consent: "true" })).toEqual({ kind: "no_consent" });
  });

  it("rejects withheld interests before any query", () => {
    for (const interest of ["internship", "camp", "university", "kenity", ""]) {
      expect(judgeLeadInput({ ...valid, interest })).toEqual({ kind: "invalid" });
    }
    expect(judgeLeadInput({ ...valid, interest: "general" })).toMatchObject({ kind: "ok" });
  });

  it("enforces field limits", () => {
    expect(judgeLeadInput({ ...valid, name: "" })).toEqual({ kind: "invalid" });
    expect(judgeLeadInput({ ...valid, name: "x".repeat(121) })).toEqual({ kind: "invalid" });
    expect(judgeLeadInput({ ...valid, email: "a@b@c" })).toEqual({ kind: "invalid" });
    expect(judgeLeadInput({ ...valid, email: "no-at-sign" })).toEqual({ kind: "invalid" });
    expect(judgeLeadInput({ ...valid, phone: "1".repeat(41) })).toEqual({ kind: "invalid" });
    expect(judgeLeadInput({ ...valid, message: "m".repeat(2001) })).toEqual({ kind: "invalid" });
  });

  it("counts a 120-character non-Latin name by characters, not UTF-16 units", () => {
    const name = "김".repeat(60) + "𝓐".repeat(60);
    expect(judgeLeadInput({ ...valid, name })).toMatchObject({ kind: "ok" });
  });

  it("treats a filled honeypot as a bot before checking anything else", () => {
    expect(judgeLeadInput({ companyWebsite: "http://spam.example" })).toEqual({ kind: "honeypot" });
  });

  it("rejects non-objects", () => {
    expect(judgeLeadInput(null)).toEqual({ kind: "invalid" });
    expect(judgeLeadInput("lead")).toEqual({ kind: "invalid" });
  });
});

describe("judgeGg8Input", () => {
  const gg8 = { interest: "gg8-event", consent: true, message: "Two seats, please." };

  it("accepts each GG8 interest with consent", () => {
    for (const interest of ["gg8-event", "gg8-partnership", "gg8-general"]) {
      expect(judgeGg8Input({ ...gg8, interest })).toMatchObject({ kind: "ok", lead: { interest } });
    }
  });

  it("treats a filled honeypot as a bot before checking anything else", () => {
    expect(judgeGg8Input({ companyWebsite: "http://spam.example" })).toEqual({ kind: "honeypot" });
    expect(judgeGg8Input({ ...gg8, companyWebsite: "x" })).toEqual({ kind: "honeypot" });
  });

  it("requires consent === true", () => {
    expect(judgeGg8Input({ ...gg8, consent: undefined })).toEqual({ kind: "no_consent" });
    expect(judgeGg8Input({ ...gg8, consent: "true" })).toEqual({ kind: "no_consent" });
  });

  it("rejects every interest outside the GG8 list", () => {
    for (const interest of ["general", "group-coaching", "leadership-advisory", "gg8", "GG8-event", ""]) {
      expect(judgeGg8Input({ ...gg8, interest })).toEqual({ kind: "invalid" });
    }
    expect(judgeGg8Input({ consent: true })).toEqual({ kind: "invalid" });
  });

  it("ignores a submitted name and email: identity comes from the account", () => {
    const verdict = judgeGg8Input({ ...gg8, name: "Someone Else", email: "else@example.com" });
    expect(verdict.kind).toBe("ok");
    if (verdict.kind !== "ok") return;
    expect(verdict.lead).not.toHaveProperty("name");
    expect(verdict.lead).not.toHaveProperty("email");
  });

  it("keeps the CCG field limits", () => {
    expect(judgeGg8Input({ ...gg8, phone: "1".repeat(41) })).toEqual({ kind: "invalid" });
    expect(judgeGg8Input({ ...gg8, organization: "o".repeat(201) })).toEqual({ kind: "invalid" });
    expect(judgeGg8Input({ ...gg8, message: "m".repeat(2001) })).toEqual({ kind: "invalid" });
  });

  it("is not the public verdict: GG8 interests stay off the CCG form", () => {
    expect(judgeLeadInput({ ...valid, interest: "gg8-event" })).toEqual({ kind: "invalid" });
  });
});

describe("hashIp", () => {
  it("is salted SHA-256 and never the raw IP", () => {
    const h = hashIp("203.0.113.7", "salt-a-long-enough-value");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).not.toContain("203.0.113.7");
    expect(hashIp("203.0.113.7", "another-salt-value-here")).not.toBe(h);
  });
});
