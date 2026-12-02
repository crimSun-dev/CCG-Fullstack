import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const base = {
  NODE_ENV: "development",
  DATABASE_URL: "postgresql://u:p@ep-public.neon.tech/ccg_public",
  LEAD_TO_EMAIL: "gm@example.com",
  LEAD_IP_SALT: "a-long-enough-salt-value",
} as NodeJS.ProcessEnv;

describe("parseEnv", () => {
  it("accepts a complete environment", () => {
    expect(parseEnv(base).LEAD_TO_EMAIL).toBe("gm@example.com");
  });

  it("refuses to start without LEAD_TO_EMAIL or DATABASE_URL", () => {
    expect(() => parseEnv({ ...base, LEAD_TO_EMAIL: undefined })).toThrow(/LEAD_TO_EMAIL/);
    expect(() => parseEnv({ ...base, DATABASE_URL: undefined })).toThrow(/DATABASE_URL/);
  });

  it("refuses the office hub database host", () => {
    expect(() => parseEnv({ ...base, HUB_DATABASE_HOST: "ep-public.neon.tech" })).toThrow(/office hub/);
  });

  it("reads blank site and lab values as unset, and refuses a short lab secret", () => {
    const blank = parseEnv({ ...base, PUBLIC_SITE_URL: "", LAB_URL: " ", LAB_ASSERTION_SECRET: "" });
    expect([blank.PUBLIC_SITE_URL, blank.LAB_URL, blank.LAB_ASSERTION_SECRET]).toEqual([undefined, undefined, undefined]);
    expect(parseEnv({ ...base, LAB_URL: "https://lab.example" }).LAB_URL).toBe("https://lab.example");
    expect(() => parseEnv({ ...base, LAB_ASSERTION_SECRET: "too-short" })).toThrow(/LAB_ASSERTION_SECRET/);
    expect(() => parseEnv({ ...base, PUBLIC_SITE_URL: "ajarin.org" })).toThrow(/PUBLIC_SITE_URL/);
  });

  it("reads a blank C-Suite database as unset, and keeps it apart from this site's and the lab's", () => {
    expect(parseEnv({ ...base, C_SUITE_DATABASE_URL: " " }).C_SUITE_DATABASE_URL).toBeUndefined();
    const cSuite = "postgresql://u:p@ep-c-suite.neon.tech/c-suite";
    expect(parseEnv({ ...base, C_SUITE_DATABASE_URL: cSuite }).C_SUITE_DATABASE_URL).toBe(cSuite);
    expect(() => parseEnv({ ...base, C_SUITE_DATABASE_URL: base.DATABASE_URL })).toThrow(/this site's database/);
    expect(() => parseEnv({ ...base, C_SUITE_DATABASE_URL: cSuite, LAB_DATABASE_URL: cSuite })).toThrow(/the lab's database/);
  });

  it("reads TRUSTED_PROXY_HOPS as an integer 0 to 5, defaulting to 1", () => {
    expect(parseEnv(base).TRUSTED_PROXY_HOPS).toBe(1);
    expect(parseEnv({ ...base, TRUSTED_PROXY_HOPS: "" }).TRUSTED_PROXY_HOPS).toBe(1);
    expect(parseEnv({ ...base, TRUSTED_PROXY_HOPS: "2" }).TRUSTED_PROXY_HOPS).toBe(2);
    expect(parseEnv({ ...base, TRUSTED_PROXY_HOPS: "0" }).TRUSTED_PROXY_HOPS).toBe(0);
    for (const bad of ["-1", "6", "x", "1.5"]) {
      expect(() => parseEnv({ ...base, TRUSTED_PROXY_HOPS: bad }), bad).toThrow(/TRUSTED_PROXY_HOPS/);
    }
  });

  it("requires a Resend key on the production deployment only", () => {
    expect(() => parseEnv({ ...base, NODE_ENV: "production", VERCEL_ENV: "production" })).toThrow(/RESEND_API_KEY/);
    expect(parseEnv({ ...base, NODE_ENV: "production", VERCEL_ENV: "preview" }).RESEND_API_KEY).toBeUndefined();
  });
});
