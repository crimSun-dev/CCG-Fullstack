import { describe, expect, it } from "vitest";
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

  it("names the club on a notice for an old GG8 row", () => {
    expect(leadSubject({ channel: "GG8", interest: "gg8-event" })).toBe(
      "GG8 enquiry (Grand Golf Business Training Club): gg8-event",
    );
    expect(noticeText({ ...lead, interest: "gg8-partnership", channel: "GG8" })).toContain("channel GG8");
  });
});

describe("membership notice", () => {
  const application = {
    id: "a1",
    name: "Rina Wijaya",
    email: "rina@example.com",
    position: "CEO",
    company: "PT Contoh",
    phone: "+62 812",
    message: null,
    priceLabel: "Rp 5.000.000 per month",
  };

  it("names the membership, the position and the company in the subject", () => {
    expect(membershipSubject(application)).toBe("Grand Golf Business Training Club Membership: CEO, PT Contoh");
  });

  it("carries the applicant, the price, and that no payment was taken", () => {
    const body = membershipText(application);
    for (const part of ["Rina Wijaya", "rina@example.com", "PT Contoh", "+62 812", "Rp 5.000.000 per month", "took none"]) {
      expect(body).toContain(part);
    }
  });
});

describe("membership decision email", () => {
  it("accepts with the plan and its price, and says payment will be arranged", async () => {
    const { renderMembershipDecision } = await import("@/lib/mailer");
    const mail = renderMembershipDecision({ to: "r@x.co", name: "Rina", decision: "ACCEPTED", planName: "p", priceLabel: "Rp 5.000.000 per month" });
    expect(mail.subject).toBe("Grand Golf Business Training Club Membership: your application is accepted");
    expect(mail.text).toContain("Hello Rina,");
    expect(mail.text).toContain("Rp 5.000.000 per month");
    expect(mail.text).toContain("We will contact you to arrange payment.");
  });

  it("declines briefly and neutrally, with no price", async () => {
    const { renderMembershipDecision } = await import("@/lib/mailer");
    const mail = renderMembershipDecision({ to: "r@x.co", name: "Rina", decision: "DECLINED", planName: "p", priceLabel: "Rp 5.000.000 per month" });
    expect(mail.subject).toBe("Grand Golf Business Training Club Membership: your application");
    expect(mail.text).not.toMatch(/Rp|IDR/);
  });

  it("names no other amount and no bank or payment details", async () => {
    const { renderMembershipDecision } = await import("@/lib/mailer");
    for (const decision of ["ACCEPTED", "DECLINED"] as const) {
      const { text } = renderMembershipDecision({ to: "r@x.co", name: "R", decision, planName: "p", priceLabel: "Rp 5.000.000 per month" });
      const amounts = text.match(/Rp\s?[\d.,]+|IDR\s?[\d.,]+/g) ?? [];
      expect(amounts.every((a) => a === "Rp 5.000.000")).toBe(true);
      expect(text).not.toMatch(/bank|account number|rekening|transfer|BCA|Mandiri|BNI|BRI/i);
    }
  });

  it("the log mailer sends it without a Resend key", async () => {
    const { createLogMailer } = await import("@/lib/mailer");
    const result = await createLogMailer("staff@x.co").sendMembershipDecision({
      to: "r@x.co",
      name: "R",
      decision: "ACCEPTED",
      planName: "p",
      priceLabel: "Rp 5.000.000 per month",
    });
    expect(result).toEqual({ status: "SENT" });
  });
});
