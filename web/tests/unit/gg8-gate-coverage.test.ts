import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

// Walks every page.tsx and route.ts of the GG8 section, signed out. Public pages render; the apply
// page sends the visitor to sign in with itself as the return page; the staff page sends them to
// sign in; every handler answers 401. A new GG8 file must be listed below, so it cannot ship
// without a decision about its gate.

vi.mock("@/lib/admin-auth", () => ({ currentAdmin: async () => null, adminFromRequest: async () => null }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
const submit = vi.fn();
const openApplication = vi.fn(async () => null);
vi.mock("@/lib/services", () => ({ membershipService: () => ({ submit, openApplication }) }));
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
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

// Every GG8 page and what a signed-out visitor gets from it.
const EXPECTED: Record<string, "public" | "not-found" | string> = {
  "/gg8": "public",
  "/gg8/membership": "public",
  "/gg8/[...missing]": "not-found",
  "/gg8/membership/apply": "REDIRECT /login?next=/gg8/membership/apply",
  "/gg8/staff": "REDIRECT /login",
};

type PageModule = { default: (props: unknown) => unknown };
const props = { searchParams: Promise.resolve({}), params: Promise.resolve({ missing: ["x"] }) };

describe("GG8 gate coverage", () => {
  it("knows every GG8 page and handler", () => {
    expect(pages.map(routeOf).sort()).toEqual(Object.keys(EXPECTED).sort());
    expect(handlers.map(routeOf)).toEqual(["/gg8/membership/applications"]);
  });

  it.each(pages.map((f) => [routeOf(f), f]))("page %s behaves as expected for a signed-out visitor", async (route, file) => {
    const mod = (await import(pathToFileURL(file).href)) as PageModule;
    const expected = EXPECTED[route];
    const render = async () => mod.default(props);
    if (expected === "public") await expect(render()).resolves.toBeTruthy();
    else if (expected === "not-found") await expect(render()).rejects.toThrow("NOT_FOUND");
    else await expect(render()).rejects.toThrow(expected!);
  });

  it.each(handlers.map((f) => [routeOf(f), f]))("handler %s answers 401 to a signed-out request", async (route, file) => {
    const mod = (await import(pathToFileURL(file).href)) as Record<string, (req: NextRequest) => Promise<Response>>;
    const exported = METHODS.filter((m) => typeof mod[m] === "function");
    expect(exported.length).toBeGreaterThan(0);
    for (const method of exported) {
      const req = new NextRequest(`http://localhost${route}`, {
        method,
        headers: { host: "localhost", "content-type": "application/json" },
        body: method === "GET" ? undefined : JSON.stringify({ position: "CEO", company: "x", phone: "1", consent: true }),
      });
      expect((await mod[method]!(req)).status).toBe(401);
    }
    expect(submit).not.toHaveBeenCalled();
  });
});
