import { describe, expect, it } from "vitest";
import { hashIp, judgeCSuiteInput, judgeLeadInput } from "@/lib/lead-service";
import { FORMER } from "../former-names";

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

describe("judgeLeadInput and the C-Suite interests", () => {
  it("keeps C-Suite interests, and the former codes, off the public CCG form", () => {
    for (const interest of ["c-suite-event", "c-suite-partnership", "c-suite-general", ...FORMER.interests]) {
      expect(judgeLeadInput({ ...valid, interest })).toEqual({ kind: "invalid" });
    }
  });
});

describe("judgeCSuiteInput (the members-only C-Suite form)", () => {
  const cSuite = { interest: "c-suite-event", consent: true };

  it("accepts each C-Suite interest with no name or email", () => {
    for (const interest of ["c-suite-event", "c-suite-partnership", "c-suite-general"]) {
      expect(judgeCSuiteInput({ ...cSuite, interest })).toMatchObject({ kind: "ok", lead: { interest } });
    }
  });

  it("rejects CCG interests and the former codes", () => {
    for (const interest of ["general", "group-coaching", "", ...FORMER.interests]) {
      expect(judgeCSuiteInput({ ...cSuite, interest })).toEqual({ kind: "invalid" });
    }
  });

  it("drops a submitted name and email: the sender is the account", () => {
    const verdict = judgeCSuiteInput({ ...cSuite, name: "Someone Else", email: "else@example.com" });
    expect(verdict.kind).toBe("ok");
    expect(verdict.kind === "ok" && verdict.lead).not.toHaveProperty("name");
    expect(verdict.kind === "ok" && verdict.lead).not.toHaveProperty("email");
  });

  it("keeps the CCG form's order and limits: honeypot, consent, then fields", () => {
    expect(judgeCSuiteInput({ companyWebsite: "http://spam.example" })).toEqual({ kind: "honeypot" });
    expect(judgeCSuiteInput({ ...cSuite, consent: "true" })).toEqual({ kind: "no_consent" });
    expect(judgeCSuiteInput({ ...cSuite, phone: "1".repeat(41) })).toEqual({ kind: "invalid" });
    expect(judgeCSuiteInput({ ...cSuite, organization: "o".repeat(201) })).toEqual({ kind: "invalid" });
    expect(judgeCSuiteInput({ ...cSuite, message: "m".repeat(2001) })).toEqual({ kind: "invalid" });
    expect(judgeCSuiteInput(null)).toEqual({ kind: "invalid" });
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
