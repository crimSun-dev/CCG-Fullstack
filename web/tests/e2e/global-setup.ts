import { execSync } from "node:child_process";
import { hashPassword } from "../../src/lib/session-service";
import { testDatabaseUrl, testGg8DatabaseUrl } from "../db/test-database";
import { EDITOR, gg8, prisma } from "./fixtures";

export default async function setup() {
  const env = { ...process.env, DATABASE_URL: testDatabaseUrl() };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  execSync("npx prisma db seed", { stdio: "inherit", env });
  const gg8Url = testGg8DatabaseUrl();
  execSync("npx prisma migrate deploy --config prisma.gg8.config.ts", {
    stdio: "inherit",
    env: { ...process.env, GG8_DATABASE_URL: gg8Url, GG8_DIRECT_URL: gg8Url },
  });
  await gg8.membershipPayment.deleteMany();
  await gg8.membership.deleteMany();
  await gg8.membershipAttempt.deleteMany();
  await prisma.rateLimitCounter.deleteMany();
  await gg8.membershipApplication.deleteMany();

  await prisma.leadAttempt.deleteMany();
  await prisma.lead.deleteMany();
  const passwordHash = await hashPassword(EDITOR.password);
  await prisma.adminUser.upsert({
    where: { email: EDITOR.email },
    create: { email: EDITOR.email, name: EDITOR.name, role: "EDITOR", passwordHash },
    update: { passwordHash, role: "EDITOR" },
  });
  await prisma.$disconnect();
  await gg8.$disconnect();
}
