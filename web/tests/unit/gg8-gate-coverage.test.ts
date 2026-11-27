import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

// Walks every page.tsx and route.ts of the GG8 section, signed out. Public pages render; the apply
// page sends the visitor to the GG8 sign-in page with itself as the return page; the staff page
// sends them to sign in; the application handler answers 401. Every GG8 file must be listed below,
// so none can ship without a decision about its gate.

vi.mock("@/lib/admin-auth", () => ({
  currentAdmin: async () => null,
  adminFromRequest: async () => null,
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
const login = vi.fn(async () => null);
const revoke = vi.fn();
vi.mock("@/lib/services", () => ({
  membershipService: () => ({ submit, openApplication: async () => null }),
  sessionService: () => ({ login, revoke }),
}));
vi.mock("@/lib/gg8-db", () => ({ gg8Db: () => null }));

const APP = fileURLToPath(new URL("../../src/app", import.meta.url));
const GG8 = join(APP, "(gg8)", "gg8");

function files(dir: string, name: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name), name) : e.name === name ? [join(dir, e.name)] : [],
  );
}

// app/(gg8)/gg8/membership/apply/page.tsx -> /gg8/membership/apply (groups are not path segments)
const routeOf = (file: string) =>
  `/${relative(APP, file)
    .split(sep)
    .slice(0, -1)
    .filter((s) => !s.startsWith("("))
    .join("/")}`;

const pages = files(GG8, "page.tsx");
const handlers = files(GG8, "route.ts");

// Every GG8 page and what a signed-out visitor gets from it.
const PAGES: Record<string, "public" | "not-found" | `REDIRECT ${string}`> = {
  "/gg8": "public",
  "/gg8/program": "public",
  "/gg8/about": "public",
  "/gg8/membership": "public",
  "/gg8/sign-in": "public",
  "/gg8/[...missing]": "not-found",
  "/gg8/membership/apply": "REDIRECT /gg8/sign-in?next=/gg8/membership/apply",
  "/gg8/staff": "REDIRECT /gg8/sign-in",
};

// Every GG8 handler, the request a signed-out browser would send it, and the answer.
const HANDLERS: Record<string, { type: string; body: string; status: number; location?: string }> = {
  // The application write refuses a signed-out caller outright.
  "/gg8/membership/applications": {
    type: "application/json",
    body: JSON.stringify({ position: "CEO", company: "x", phone: "1", consent: true }),
    status: 401,
  },
  // Signing in is the one thing a signed-out visitor may post; wrong credentials go back to the form.
  "/gg8/session": {
    type: "application/x-www-form-urlencoded",
    body: "email=a%40b.co&password=wrong",
    status: 303,
    location: "http://localhost/gg8/sign-in?error=signin",
  },
  // Signing out with no session just returns to the GG8 home.
  "/gg8/sign-out": { type: "application/x-www-form-urlencoded", body: "", status: 303, location: "http://localhost/gg8" },
};

type PageModule = { default: (props: unknown) => unknown };
const props = { searchParams: Promise.resolve({}), params: Promise.resolve({ missing: ["x"] }) };

describe("GG8 gate coverage", () => {
  it("knows every GG8 page and handler", () => {
    expect(pages.map(routeOf).sort()).toEqual(Object.keys(PAGES).sort());
    expect(handlers.map(routeOf).sort()).toEqual(Object.keys(HANDLERS).sort());
  });

  it.each(pages.map((f) => [routeOf(f), f]))("page %s behaves as expected for a signed-out visitor", async (route, file) => {
    const mod = (await import(pathToFileURL(file).href)) as PageModule;
    const expected = PAGES[route]!;
    const render = async () => mod.default(props);
    if (expected === "public") await expect(render()).resolves.toBeTruthy();
    else if (expected === "not-found") await expect(render()).rejects.toThrow("NOT_FOUND");
    else await expect(render()).rejects.toThrow(expected);
  });

  it.each(handlers.map((f) => [routeOf(f), f]))("handler %s answers a signed-out POST as expected", async (route, file) => {
    const mod = (await import(pathToFileURL(file).href)) as Record<string, (req: NextRequest) => Promise<Response>>;
    expect(Object.keys(mod).filter((k) => /^[A-Z]+$/.test(k))).toEqual(["POST"]);
    const expected = HANDLERS[route]!;
    const res = await mod.POST!(
      new NextRequest(`http://localhost${route}`, {
        method: "POST",
        headers: { host: "localhost", "content-type": expected.type },
        body: expected.body,
      }),
    );
    expect(res.status).toBe(expected.status);
    if (expected.location) expect(res.headers.get("location")).toBe(expected.location);
    expect(submit).not.toHaveBeenCalled();
  });
});
