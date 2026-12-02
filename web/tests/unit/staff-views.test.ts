import { NextRequest } from "next/server";
import { isValidElement, type ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminUser } from "@/lib/session-service";
import { verifyLabAssertion } from "@/lib/token-assertion";
import { FORMER } from "../former-names";

const SECRET = "s".repeat(40);
let current: AdminUser | null = null;
let labConfigured = true;
let labEmbedded = false;
type LeadRow = { id: string; channel: string; createdAt: Date; name: string; email: string; phone: null; organization: null; interest: string; message: null; emailStatus: string };
const findMany = vi.fn(async (_args?: unknown): Promise<LeadRow[]> => []);
const count = vi.fn(async (_args?: unknown) => 0);
const listPeople = vi.fn(async () => []);

vi.mock("@/lib/admin-auth", () => ({ currentAdmin: async () => current, adminFromRequest: async () => current }));
vi.mock("@/lib/env", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/env")>()),
  env: () =>
    labEmbedded
      ? { LAB_DATABASE_URL: "postgresql://lab/db", LAB_ASSERTION_SECRET: SECRET }
      : labConfigured
        ? { LAB_URL: "https://lab.example/", LAB_ASSERTION_SECRET: SECRET }
        : {},
}));
vi.mock("@/lib/db", () => ({ db: () => ({ lead: { findMany, count } }) }));
vi.mock("@/lib/services", () => ({
  liveContent: () => ({ listPublicPrograms: async () => [], listPeople }),
  avatarStore: () => ({ version: async () => null }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

const { default: AdminPage } = await import("@/app/(ccg)/admin/page");
const { default: AccountPage } = await import("@/app/(ccg)/account/page");
const { LabButton } = await import("@/components/LabButton");
const { POST: launch } = await import("@/app/lab/launch/route");

const user = (role: AdminUser["role"]): AdminUser => ({ id: "id-1", email: "draven@ccg.test", name: "Draven Chen", role });
const openAdmin = () => AdminPage({ searchParams: Promise.resolve({}) });

// Finds every element matching a test in a server-rendered tree, without a DOM.
function findAll(node: unknown, match: (el: ReactElement) => boolean, out: ReactElement[] = []): ReactElement[] {
  if (Array.isArray(node)) node.forEach((n) => findAll(n, match, out));
  else if (isValidElement(node)) {
    if (match(node)) out.push(node);
    findAll((node.props as { children?: unknown }).children, match, out);
  }
  return out;
}

// The visible words of a rendered element, without a DOM.
function text(node: unknown): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (isValidElement(node)) return text((node.props as { children?: unknown }).children);
  return "";
}

beforeEach(() => {
  findMany.mockClear();
  findMany.mockResolvedValue([]);
  count.mockClear();
  listPeople.mockClear();
  labConfigured = true;
  labEmbedded = false;
});

describe("enquiry list (/admin)", () => {
  it("a MEMBER is sent to /account before any lead is queried", async () => {
    current = user("MEMBER");
    await expect(openAdmin()).rejects.toThrow("REDIRECT /account");
    expect(findMany).not.toHaveBeenCalled();
  });

  it("signed out goes to /login", async () => {
    current = null;
    await expect(openAdmin()).rejects.toThrow("REDIRECT /login");
  });

  it.each(["STAFF", "EDITOR", "ADMIN", "OWNER"] as const)("%s reads every enquiry, unfiltered", async (role) => {
    current = user(role);
    await openAdmin();
    expect(findMany).toHaveBeenCalledTimes(1);
    expect((findMany.mock.calls[0][0] as Record<string, unknown>).where).toBeUndefined();
  });

  it("STAFF does not get the content forms; EDITOR does", async () => {
    current = user("STAFF");
    await openAdmin();
    expect(listPeople).not.toHaveBeenCalled();
    current = user("EDITOR");
    await openAdmin();
    expect(listPeople).toHaveBeenCalled();
  });
});

describe("CK Virtual Lab button", () => {
  it("is absent for a MEMBER", () => {
    expect(LabButton({ role: "MEMBER" })).toBeNull();
  });

  it.each(["STAFF", "EDITOR", "ADMIN", "OWNER"])("shows the supplied image as a submit control for %s", (role) => {
    const el = LabButton({ role })!;
    expect(el.props).toMatchObject({ method: "post", action: "/lab/launch" });
    const [img] = findAll(el, (e) => e.type === "img");
    expect(img.props).toMatchObject({ src: "/brand/ck-virtual-lab-mark.png" });
    const button = findAll(el, (e) => e.type === "button")[0];
    expect(button.props).toMatchObject({ type: "submit", disabled: false });
    expect(text(button)).toBe("Open CK Virtual Lab" + "Staff only");
  });

  it("stays visible but shut, and says why, when the lab has no address", () => {
    labConfigured = false;
    const el = LabButton({ role: "ADMIN" })!;
    expect(el.props).toMatchObject({ method: "post", action: "/lab/launch" });
    const button = findAll(el, (e) => e.type === "button")[0];
    expect(button.props).toMatchObject({ disabled: true, "aria-describedby": "lab-launch-note" });
    expect(text(button)).toBe("CK Virtual Lab" + "Not connected yet");
  });

  it("the admin page no longer links to the old virtual office", async () => {
    current = user("ADMIN");
    const tree = await openAdmin();
    expect(findAll(tree, (e) => (e.props as { href?: string }).href === "/office/")).toHaveLength(0);
  });

  it("is on the staff admin page", async () => {
    current = user("STAFF");
    const tree = await openAdmin();
    expect(findAll(tree, (e) => e.type === LabButton)).toHaveLength(1);
  });
});

describe("POST /lab/launch", () => {
  const post = (headers: Record<string, string> = {}) =>
    launch(new NextRequest("http://localhost/lab/launch", { method: "POST", headers: { host: "localhost", ...headers } }));

  it("sends staff to the lab with a signed assertion in the fragment", async () => {
    current = user("STAFF");
    const res = await post();
    expect(res.status).toBe(303);
    const location = new URL(res.headers.get("location")!);
    expect(location.origin + location.pathname).toBe("https://lab.example/");
    expect(location.search).toBe("");
    const token = location.hash.replace(/^#ccg=/, "");
    expect(verifyLabAssertion(token, SECRET)).toMatchObject({ email: "draven@ccg.test", name: "Draven Chen", role: "STAFF" });
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
  });

  it("refuses a MEMBER, a stranger, and another origin", async () => {
    current = user("MEMBER");
    expect((await post()).status).toBe(403);
    current = null;
    expect((await post()).headers.get("location")).toMatch(/\/login$/);
    current = user("ADMIN");
    expect((await post({ origin: "https://evil.example" })).status).toBe(403);
  });

  it("sends staff into this site's own /lab when the lab is served here", async () => {
    current = user("STAFF");
    labEmbedded = true;
    const res = await post({ "x-forwarded-host": "ajarin.org", "x-forwarded-proto": "https" });
    const location = new URL(res.headers.get("location")!);
    expect(location.origin + location.pathname).toBe("https://ajarin.org/lab");
    expect(verifyLabAssertion(location.hash.replace(/^#ccg=/, ""), SECRET)).toMatchObject({ role: "STAFF" });
    expect(LabButton({ role: "STAFF" })!.props.children.props.disabled).toBe(false);
  });

  it("sends staff back to admin when the lab is not configured", async () => {
    current = user("ADMIN");
    labConfigured = false;
    const res = await post();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toMatch(/\/admin\?error=lab$/);
  });
});

describe("enquiry channel (/admin)", () => {
  const lead = (id: string, channel: string, interest: string): LeadRow => ({
    id, channel, interest, createdAt: new Date("2026-11-27T00:00:00Z"), name: "N", email: "n@x.co",
    phone: null, organization: null, message: null, emailStatus: "SENT",
  });
  const open = (channel?: string) => AdminPage({ searchParams: Promise.resolve(channel === undefined ? {} : { channel }) });

  it("STAFF filtering to C-Suite queries and counts only C-Suite, and sees each row's channel", async () => {
    current = user("STAFF");
    findMany.mockResolvedValueOnce([lead("g1", "C_SUITE", "c-suite-event")]);
    const tree = await open("C_SUITE");
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { channel: "C_SUITE" } }));
    expect(count).toHaveBeenCalledWith({ where: { channel: "C_SUITE" } });
    const headers = findAll(tree, (el) => el.type === "th").map(text);
    expect(headers[1]).toBe("Channel");
    const cells = findAll(tree, (el) => el.type === "td").map(text);
    expect(cells).toContain("C-Suite");
    const filters = findAll(tree, (el) => (el.props as { "aria-label"?: string })["aria-label"] === "Filter by channel").map(text);
    expect(filters[0]).toContain("C-Suite");
  });

  it("filters to CCG the same way, and ignores any other value", async () => {
    current = user("STAFF");
    await open("CCG");
    expect(findMany).toHaveBeenLastCalledWith(expect.objectContaining({ where: { channel: "CCG" } }));
    // The former channel value is not a filter any more: the migration converted those rows.
    for (const other of [FORMER.channel, "c-suite", "OTHER", ""]) {
      await open(other);
      expect(findMany).toHaveBeenLastCalledWith(expect.objectContaining({ where: undefined }));
      expect(count).toHaveBeenLastCalledWith({ where: undefined });
    }
  });

  it("keeps the filter on the pager links", async () => {
    current = user("ADMIN");
    count.mockResolvedValueOnce(120);
    const tree = await AdminPage({ searchParams: Promise.resolve({ channel: "C_SUITE", page: "2" }) });
    const hrefs = findAll(tree, (el) => typeof (el.props as { href?: unknown }).href === "string").map(
      (el) => (el.props as { href: string }).href,
    );
    expect(hrefs).toEqual(expect.arrayContaining(["/admin?channel=C_SUITE&page=1", "/admin?channel=C_SUITE&page=3"]));
  });

  it("a MEMBER is still redirected to /account, whatever the filter", async () => {
    current = user("MEMBER");
    await expect(open("C_SUITE")).rejects.toThrow("REDIRECT /account");
    expect(findMany).not.toHaveBeenCalled();
    expect(count).not.toHaveBeenCalled();
  });
});

describe("/account after the C-Suite section moved out", () => {
  it.each(["MEMBER", "STAFF"] as const)("a signed-in %s sees no link to /c-suite", async (role) => {
    current = user(role);
    const tree = await AccountPage({ searchParams: Promise.resolve({}) });
    const hrefs = findAll(tree, (el) => typeof (el.props as { href?: unknown }).href === "string").map(
      (el) => (el.props as { href: string }).href,
    );
    expect(hrefs.some((h) => h.startsWith("/c-suite"))).toBe(false);
    expect(text(tree)).not.toMatch(FORMER.pattern);
  });
});
