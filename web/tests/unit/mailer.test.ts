import { describe, expect, it } from "vitest";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { leadSubject, membershipSubject, membershipText, noticeText, withTimeout, type MailResult } from "@/lib/mailer";

describe("withTimeout", () => {
  it("returns FAILED when the provider never resolves, within the budget", async () => {
    const started = Date.now();
    const result = await withTimeout(new Promise<MailResult>(() => {}), 100);
    expect(result).toMatchObject({ status: "FAILED" });
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it("maps a thrown provider error to FAILED", async () => {
    const result = await withTimeout(Promise.reject(new Error("503 from provider")), 100);
    expect(result).toEqual({ status: "FAILED", reason: "503 from provider" });
  });

  it("passes SENT through", async () => {
    expect(await withTimeout(Promise.resolve({ status: "SENT" }), 100)).toEqual({ status: "SENT" });
  });
});

describe("lead notice", () => {
  const lead = { id: "l1", name: "Ayu", email: "ayu@example.com", message: null };

  it("keeps the CCG subject exactly as before", () => {
    expect(leadSubject({ channel: "CCG", interest: "group-coaching" })).toBe("Website enquiry: group-coaching");
    expect(noticeText({ ...lead, interest: "general", channel: "CCG" }).split("\n")[0]).toBe(
      "New enquiry from the CK Coaching Group website",
    );
  });

  it("names the section on a notice for an earlier C-Suite enquiry", () => {
    expect(leadSubject({ channel: "C_SUITE", interest: "c-suite-event" })).toMatch(/^C-Suite enquiry (.+): c-suite-event$/);
    expect(noticeText({ ...lead, interest: "c-suite-partnership", channel: "C_SUITE" })).toContain("channel C-Suite");
  });
});

// No price, payment or bank detail in any email the section sends (c-suite-membership).
const NO_MONEY = /\bRp\b|\bIDR\b|per month|\bprice|\bpayment|\bbank\b|account number|rekening|\btransfer|\bBCA\b|\bMandiri\b|\bBNI\b|\bBRI\b/i;

describe("membership notice", () => {
  const application = {
    id: "a1",
    name: "Rina Wijaya",
    email: "rina@example.com",
    position: "CEO",
    company: "PT Contoh",
    phone: "+62 812",
    message: null,
  };

  it("names the membership, the position and the company in the subject", () => {
    expect(membershipSubject(application)).toBe(`${C_SUITE_NAMES.membership}: CEO, PT Contoh`);
  });

  it("carries the applicant, and no price or payment", () => {
    const body = membershipText(application);
    expect(body.split("\n")[0]).toBe(`New ${C_SUITE_NAMES.membership} application`);
    for (const part of ["Rina Wijaya", "rina@example.com", "PT Contoh", "+62 812"]) expect(body).toContain(part);
    expect(body).not.toMatch(NO_MONEY);
  });
});

describe("membership decision email", () => {
  it("accepts, naming the membership, and says C-Suite will be in touch", async () => {
    const { renderMembershipDecision } = await import("@/lib/mailer");
    const mail = renderMembershipDecision({ to: "r@x.co", name: "Rina", decision: "ACCEPTED", planName: "p" });
    expect(mail.subject).toBe(`${C_SUITE_NAMES.membership}: your application is accepted`);
    expect(mail.text).toContain("Hello Rina,");
    expect(mail.text).toContain(`Your application for ${C_SUITE_NAMES.membership} is accepted.`);
    expect(mail.text).toContain("We will be in touch with the next steps.");
  });

  it("declines briefly and neutrally", async () => {
    const { renderMembershipDecision } = await import("@/lib/mailer");
    const mail = renderMembershipDecision({ to: "r@x.co", name: "Rina", decision: "DECLINED", planName: "p" });
    expect(mail.subject).toBe(`${C_SUITE_NAMES.membership}: your application`);
  });

  it("names no amount and no price, payment or bank detail", async () => {
    const { renderMembershipDecision } = await import("@/lib/mailer");
    for (const decision of ["ACCEPTED", "DECLINED"] as const) {
      const { subject, text } = renderMembershipDecision({ to: "r@x.co", name: "R", decision, planName: "p" });
      expect(`${subject}\n${text}`).not.toMatch(NO_MONEY);
    }
  });

  it("the log mailer sends it without a Resend key", async () => {
    const { createLogMailer } = await import("@/lib/mailer");
    const result = await createLogMailer("staff@x.co").sendMembershipDecision({ to: "r@x.co", name: "R", decision: "ACCEPTED", planName: "p" });
    expect(result).toEqual({ status: "SENT" });
  });
});
