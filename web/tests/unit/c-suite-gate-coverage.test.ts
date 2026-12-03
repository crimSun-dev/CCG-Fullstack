import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminUser } from "@/lib/session-service";

// Walks every page.tsx and route.ts of the C-Suite section, signed out and as a plain MEMBER. Every C-Suite
// file must be listed below, so none can ship without a decision about its gate, and removing a
// gate call fails here.

let current: AdminUser | null = null;
vi.mock("@/lib/admin-auth", () => ({
  currentAdmin: async () => current,
  adminFromRequest: async () => current,
  sessionCookie: () => "ccg_session=x",
  clearedSessionCookie: () => "ccg_session=; Max-Age=0",
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
const submit = vi.fn();
const submitCSuite = vi.fn(async () => ({ ok: true, id: "lead-1" }));
const lifecycle = {
  decide: vi.fn(),
  withdraw: vi.fn(async () => ({ ok: false, error: "NOTHING_TO_WITHDRAW" })),
  cancel: vi.fn(),
  accountView: vi.fn(async () => ({ kind: "FORM", lastStatus: null })),
  redactExpired: vi.fn(async () => 0),
};
vi.mock("@/lib/services", () => ({
  cSuiteServices: async () => ({ status: "OPEN", membership: { submit }, lifecycle }),
  leadService: () => ({ submitCSuite }),
  sessionService: () => ({ login: async () => ({ ok: false, reason: "INVALID" }), revoke: async () => {} }),
  rateLimiter: () => ({ hit: async () => ({ allowed: true, retryAfterSeconds: 0 }) }),
}));
vi.mock("@/lib/c-suite-db", () => ({ cSuiteDb: () => null }));
vi.mock("@/lib/env", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/env")>()),
  env: () => ({ TRUSTED_PROXY_HOPS: 1 }),
}));

const APP = fileURLToPath(new URL("../../src/app", import.meta.url));
const SECTION = join(APP, "(c-suite)", "c-suite");
const ID = "11111111-1111-4111-8111-111111111111";

function files(dir: string, name: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name), name) : e.name === name ? [join(dir, e.name)] : [],
  );
}

// app/(c-suite)/c-suite/membership/apply/page.tsx -> /c-suite/membership/apply (groups are not path segments)
const routeOf = (file: string) =>
  `/${relative(APP, file)
    .split(sep)
    .slice(0, -1)
    .filter((s) => !s.startsWith("("))
    .join("/")}`;

const pages = files(SECTION, "page.tsx");
const handlers = files(SECTION, "route.ts");

type PageOutcome = "public" | "not-found" | `REDIRECT ${string}`;
// Every C-Suite page: what a signed-out visitor gets, and what a signed-in MEMBER gets.
const PAGES: Record<string, { anonymous: PageOutcome; member: PageOutcome }> = {
  "/c-suite": { anonymous: "public", member: "public" },
  "/c-suite/program": { anonymous: "public", member: "public" },
  "/c-suite/about": { anonymous: "public", member: "public" },
  "/c-suite/membership": { anonymous: "public", member: "public" },
  "/c-suite/sign-in": { anonymous: "public", member: "REDIRECT /c-suite/membership" },
  "/c-suite/[...missing]": { anonymous: "not-found", member: "not-found" },
  "/c-suite/membership/apply": { anonymous: "REDIRECT /c-suite/sign-in?next=/c-suite/membership/apply", member: "public" },
  "/c-suite/contact": { anonymous: "REDIRECT /c-suite/sign-in?next=/c-suite/contact", member: "public" },
  "/c-suite/staff": { anonymous: "REDIRECT /c-suite/sign-in", member: "REDIRECT /c-suite" },
  "/c-suite/staff/members": { anonymous: "REDIRECT /c-suite/sign-in", member: "REDIRECT /c-suite" },
};

// Every C-Suite handler: the JSON answer to a signed-out POST and to a MEMBER's POST.
const HANDLERS: Record<string, { anonymous: number; member: number; body?: string; form?: boolean }> = {
  "/c-suite/membership/applications": { anonymous: 401, member: 202 },
  "/c-suite/membership/withdraw": { anonymous: 401, member: 409 },
  "/c-suite/enquiries": { anonymous: 401, member: 202 },
  "/c-suite/session": { anonymous: 303, member: 303, form: true, body: "email=a%40b.co&password=wrong" },
  "/c-suite/sign-out": { anonymous: 303, member: 303, form: true, body: "" },
  // Staff actions: a MEMBER is refused before anything else happens.
  "/c-suite/staff/applications/[id]/decision": { anonymous: 401, member: 403 },
  "/c-suite/staff/memberships/[id]/cancel": { anonymous: 401, member: 403 },
};

type PageModule = { default: (props: unknown) => unknown };
const props = { searchParams: Promise.resolve({}), params: Promise.resolve({ missing: ["x"] }) };
const member: AdminUser = { id: "m", email: "m@x.co", name: "Member", role: "MEMBER" };

beforeEach(() => {
  submit.mockReset();
  submit.mockResolvedValue({ ok: true, id: "a" });
  submitCSuite.mockClear();
  Object.values(lifecycle).forEach((f) => f.mockClear());
});

async function expectPage(file: string, outcome: PageOutcome) {
  const mod = (await import(pathToFileURL(file).href)) as PageModule;
  const render = async () => mod.default(props);
  if (outcome === "public") await expect(render()).resolves.toBeTruthy();
  else if (outcome === "not-found") await expect(render()).rejects.toThrow("NOT_FOUND");
  else await expect(render()).rejects.toThrow(outcome);
}

async function post(file: string, route: string) {
  const mod = (await import(pathToFileURL(file).href)) as Record<string, (req: NextRequest, ctx?: unknown) => Promise<Response>>;
  expect(Object.keys(mod).filter((k) => /^[A-Z]+$/.test(k))).toEqual(["POST"]);
  const spec = HANDLERS[route]!;
  const req = new NextRequest(`http://localhost${route.replace("[id]", ID)}`, {
    method: "POST",
    headers: { host: "localhost", "content-type": spec.form ? "application/x-www-form-urlencoded" : "application/json" },
    body: spec.body ?? JSON.stringify({ position: "CEO", company: "x", phone: "1", consent: true }),
  });
  return mod.POST!(req, { params: Promise.resolve({ id: ID }) });
}

describe("C-Suite gate coverage", () => {
  it("knows every C-Suite page and handler", () => {
    expect(pages.map(routeOf).sort()).toEqual(Object.keys(PAGES).sort());
    expect(handlers.map(routeOf).sort()).toEqual(Object.keys(HANDLERS).sort());
  });

  it.each(pages.map((f) => [routeOf(f), f]))("page %s, signed out", async (route, file) => {
    current = null;
    await expectPage(file, PAGES[route]!.anonymous);
  });

  it.each(pages.map((f) => [routeOf(f), f]))("page %s, as a MEMBER", async (route, file) => {
    current = member;
    await expectPage(file, PAGES[route]!.member);
  });

  it.each(handlers.map((f) => [routeOf(f), f]))("handler %s, signed out", async (route, file) => {
    current = null;
    expect((await post(file, route)).status).toBe(HANDLERS[route]!.anonymous);
    expect(submit).not.toHaveBeenCalled();
    expect(submitCSuite).not.toHaveBeenCalled();
    for (const f of Object.values(lifecycle)) expect(f).not.toHaveBeenCalled();
  });

  it.each(handlers.map((f) => [routeOf(f), f]))("handler %s, as a MEMBER", async (route, file) => {
    current = member;
    expect((await post(file, route)).status).toBe(HANDLERS[route]!.member);
    for (const f of [lifecycle.decide, lifecycle.cancel]) expect(f).not.toHaveBeenCalled();
  });
});
