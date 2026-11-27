import "dotenv/config";
import { createGg8Client } from "../src/lib/gg8-db";
import { createLogMailer } from "../src/lib/mailer";
import { createMembershipLifecycle } from "../src/lib/membership-lifecycle";
import { gg8PriceLabel } from "../src/lib/membership-service";

// `pnpm gg8:retention`: erases phone and message on GG8 applications declined or withdrawn more
// than 12 months ago, in batches of 100 until none are left. /gg8/staff does the same on every
// visit; this is for operators. Each erasure leaves a REDACT audit event.
const url = process.env.GG8_DATABASE_URL?.trim();
if (!url) {
  console.error("GG8_DATABASE_URL is not set");
  process.exit(1);
}
const prisma = createGg8Client(url);
try {
  const lifecycle = createMembershipLifecycle({ prisma, mailer: createLogMailer("unused"), priceLabel: gg8PriceLabel });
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
