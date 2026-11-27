import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

// Every page.tsx and route.ts under app/gg8 must refuse a signed-out request on its own: a page
// sends it to sign in with its own path as the return page, a handler answers 401. A new GG8 file
// is picked up automatically, so forgetting the gate fails here.

vi.mock("@/lib/admin-auth", () => ({ currentAdmin: async () => null, adminFromRequest: async () => null }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));
const submitGg8 = vi.fn();
vi.mock("@/lib/services", () => ({ leadService: () => ({ submit: vi.fn(), submitGg8 }) }));

const APP = fileURLToPath(new URL("../../src/app", import.meta.url));
const GG8 = join(APP, "gg8");

function files(dir: string, name: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name), name) : e.name === name ? [join(dir, e.name)] : [],
  );
}

// app/gg8/contact/page.tsx -> /gg8/contact
const routeOf = (file: string) => `/${relative(APP, file).split(sep).slice(0, -1).join("/")}`;

const pages = files(GG8, "page.tsx");
const handlers = files(GG8, "route.ts");
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

describe("GG8 gate coverage", () => {
  it("finds the GG8 pages and handlers", () => {
    expect(pages.map(routeOf).sort()).toEqual(["/gg8", "/gg8/contact"]);
    expect(handlers.map(routeOf)).toEqual(["/gg8/enquiries"]);
  });

  it.each(pages.map((f) => [routeOf(f), f]))("page %s sends a signed-out visitor to sign in", async (route, file) => {
    const mod = (await import(pathToFileURL(file).href)) as { default: (props: unknown) => Promise<unknown> };
    await expect(mod.default({ searchParams: Promise.resolve({}), params: Promise.resolve({}) })).rejects.toThrow(
      `REDIRECT /login?next=${route}`,
    );
  });

  it.each(pages.map((f) => [routeOf(f), f]))("page %s gives a signed-out visitor no GG8 title or description", async (_route, file) => {
    const mod = (await import(pathToFileURL(file).href)) as { generateMetadata?: () => Promise<Record<string, unknown>> };
    expect(typeof mod.generateMetadata).toBe("function");
    expect(await mod.generateMetadata!()).toEqual({ robots: { index: false, follow: false } });
  });

  it("the layout marks every GG8 page noindex, nofollow, and leaves the gate to the pages", async () => {
    const mod = (await import(pathToFileURL(join(GG8, "layout.tsx")).href)) as {
      default: (props: { children: unknown }) => unknown;
      metadata: unknown;
    };
    expect(mod.metadata).toEqual({ robots: { index: false, follow: false } });
    // A layout redirect would send /gg8/contact back to /gg8 after sign-in.
    expect(mod.default({ children: "child" })).toBe("child");
  });

  it.each(handlers.map((f) => [routeOf(f), f]))("handler %s answers 401 to a signed-out request", async (route, file) => {
    const mod = (await import(pathToFileURL(file).href)) as Record<string, (req: NextRequest) => Promise<Response>>;
    const exported = METHODS.filter((m) => typeof mod[m] === "function");
    expect(exported.length).toBeGreaterThan(0);
    for (const method of exported) {
      const req = new NextRequest(`http://localhost${route}`, {
        method,
        headers: { host: "localhost", "content-type": "application/json" },
        body: method === "GET" ? undefined : JSON.stringify({ interest: "gg8-event", consent: true }),
      });
      expect((await mod[method]!(req)).status).toBe(401);
    }
    expect(submitGg8).not.toHaveBeenCalled();
  });
});
