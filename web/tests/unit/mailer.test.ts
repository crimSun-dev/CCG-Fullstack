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
