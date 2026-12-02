import { execSync } from "node:child_process";
import { hashPassword } from "../../src/lib/session-service";
import { testDatabaseUrl, testCSuiteDatabaseUrl } from "../db/test-database";
import { EDITOR, cSuite, prisma } from "./fixtures";

export default async function setup() {
  const env = { ...process.env, DATABASE_URL: testDatabaseUrl() };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  execSync("npx prisma db seed", { stdio: "inherit", env });
  const cSuiteUrl = testCSuiteDatabaseUrl();
  execSync("npx prisma migrate deploy --config prisma.c-suite.config.ts", {
    stdio: "inherit",
    env: { ...process.env, C_SUITE_DATABASE_URL: cSuiteUrl, C_SUITE_DIRECT_URL: cSuiteUrl },
  });
  await cSuite.membershipPayment.deleteMany();
  await cSuite.membership.deleteMany();
  await cSuite.membershipAttempt.deleteMany();
  await prisma.rateLimitCounter.deleteMany();
  await cSuite.membershipApplication.deleteMany();

  await prisma.leadAttempt.deleteMany();
  await prisma.lead.deleteMany();
  const passwordHash = await hashPassword(EDITOR.password);
  await prisma.adminUser.upsert({
    where: { email: EDITOR.email },
    create: { email: EDITOR.email, name: EDITOR.name, role: "EDITOR", passwordHash },
    update: { passwordHash, role: "EDITOR" },
  });
  await prisma.$disconnect();
  await cSuite.$disconnect();
}
