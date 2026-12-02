import "dotenv/config";
import { createCSuiteClient } from "../src/lib/c-suite-db";
import { createLogMailer } from "../src/lib/mailer";
import { createMembershipLifecycle } from "../src/lib/membership-lifecycle";
import { cSuitePriceLabel } from "../src/lib/membership-service";

// `pnpm c-suite:retention`: erases phone and message on GG8 applications declined or withdrawn more
// than 12 months ago, in batches of 100 until none are left. /c-suite/staff does the same on every
// visit; this is for operators. Each erasure leaves a REDACT audit event.
const url = process.env.C_SUITE_DATABASE_URL?.trim();
if (!url) {
  console.error("C_SUITE_DATABASE_URL is not set");
  process.exit(1);
}
const prisma = createCSuiteClient(url);
try {
  const lifecycle = createMembershipLifecycle({ prisma, mailer: createLogMailer("unused"), priceLabel: cSuitePriceLabel });
  let total = 0;
  for (;;) {
    const n = await lifecycle.redactExpired(100);
    total += n;
    if (n < 100) break;
  }
  console.log(`GG8 retention: erased ${total} application(s)`);
} finally {
  await prisma.$disconnect();
}
