import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";
import { FORMER } from "../former-names";

// Design D4: the code reads only C_SUITE_DATABASE_URL and C_SUITE_DIRECT_URL. A host that still has
// only the former variable gets one warning at build, naming the new one, and the section stays
// "not open right now"; the CCG build is never blocked.

const WEB = fileURLToPath(new URL("../..", import.meta.url));
const migrate = (env: Record<string, string>) =>
  spawnSync(process.execPath, ["scripts/migrate-c-suite.mjs"], {
    cwd: WEB,
    encoding: "utf8" as const,
    // Only what node needs, so the test run's own database variables never reach the script.
    env: { NODE_ENV: "test", PATH: process.env.PATH ?? "", SystemRoot: process.env.SystemRoot ?? "", ...env },
  });

describe("the renamed C-Suite variables", () => {
  it("warns once, naming C_SUITE_DATABASE_URL, when only the former variable is set, and skips the migrations", () => {
    const run = migrate({ [FORMER.variables.database]: "postgresql://u:p@db.example/section" });
    expect(run.status).toBe(0);
    const warnings = run.stderr.split("\n").filter((l) => l.includes("C_SUITE_DATABASE_URL"));
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain(FORMER.variables.database);
    expect(warnings[0]).toMatch(/not open right now/);
    expect(run.stdout).toContain("No C_SUITE_DATABASE_URL: skipping the C-Suite migrations");
  });

  it("says nothing about former names when neither is set", () => {
    const run = migrate({});
    expect(run.status).toBe(0);
    expect(run.stderr).not.toContain(FORMER.variables.database);
  });

  it("does not read the former variable as the section's database", () => {
    const env = parseEnv({ ...minimalEnv(), [FORMER.variables.database]: "postgresql://u:p@db.example/section" });
    expect(env.C_SUITE_DATABASE_URL).toBeUndefined();
  });
});

function minimalEnv(): NodeJS.ProcessEnv {
  return { NODE_ENV: "development", DATABASE_URL: "postgresql://u:p@ep-public.neon.tech/ccg_public", LEAD_TO_EMAIL: "gm@example.com", LEAD_IP_SALT: "a-long-enough-salt-value" } as NodeJS.ProcessEnv;
}
