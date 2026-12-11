import { expect, test, type Page } from "@playwright/test";
import { compositorDuring, isChromium } from "./motion-probe";

// ccg-public-site: "The passage between CCG pages". The page closes onto the emblem's centre, the emblem
// waits with its two Cs turned apart and names the next page, then the Cs lock and the next page opens out of
// the centre. Each document notes html[data-pass] on every change, with the time, the name shown, whether the
// page's entrance has been released (data-pass-clear) and the scroll position.

type PassNote = { at: number; pass: string | null; clear: boolean; name: string | null; scrollY: number; path: string };

async function watchPass(page: Page) {
  await page.addInitScript(() => {
    const log: PassNote[] = [];
    (window as unknown as { __passLog: PassNote[] }).__passLog = log;
    const note = () =>
      log.push({
        at: performance.now(),
        pass: document.documentElement.getAttribute("data-pass"),
        clear: document.documentElement.hasAttribute("data-pass-clear"),
        name: document.querySelector(".ccg-pass__name")?.textContent ?? null,
        scrollY: window.scrollY,
        path: location.pathname,
      });
    new MutationObserver(note).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-pass", "data-pass-clear"] });
  });
}

const passLog = (page: Page) => page.evaluate(() => (window as unknown as { __passLog?: PassNote[] }).__passLog ?? []);
const resetLog = (page: Page) => page.evaluate(() => ((window as unknown as { __passLog: PassNote[] }).__passLog.length = 0));
const phases = (log: PassNote[]) => log.filter((n, i) => i === 0 || n.pass !== log[i - 1].pass).map((n) => n.pass);

/** Follows the header's link to `href`, through the phone menu where the bar has no room for the links. */
async function follow(page: Page, href: string) {
  if (await page.locator(".site-nav").isVisible()) await page.locator(`.site-nav a[href="${href}"]`).click();
  else {
    await page.locator(".site-menu summary").click();
    await page.locator(`.site-menu__panel a[href="${href}"]`).click();
  }
}

async function ready(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("html")).toHaveAttribute("data-pass", "idle");
}

async function expectIdleAndClean(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 3000 });
  await expect(page.locator(".ccg-pass")).toBeHidden();
  // Nothing is kept on its own layer, and nothing of it runs, once the passage is over.
  const layered = await page.locator(".ccg-pass, .ccg-pass *").evaluateAll((els) => els.map((e) => getComputedStyle(e).willChange).filter((w) => w !== "auto"));
  expect(layered).toEqual([]);
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a.effect as KeyframeEffect | null)?.target instanceof Element && ((a.effect as KeyframeEffect).target as Element).closest(".ccg-pass")).length);
  expect(running).toBe(0);
}

test.describe("the passage between CCG pages", () => {
  test("Philosophy to Programs closes onto the emblem, names Programs, locks and opens onto Programs @motion @narrow", async ({ page }) => {
    await watchPass(page);
    await ready(page, "/philosophy");
    await follow(page, "/programs");
    await page.waitForURL(/\/programs$/);
    await expectIdleAndClean(page);
    const log = await passLog(page);
    expect(phases(log).slice(-4)).toEqual(["closing", "shut", "opening", "idle"]);
    expect(log.find((n) => n.pass === "shut")?.name, "the emblem names the page being opened").toBe("Programs");
    // The page's entrance is released only once the lock is complete.
    const opening = log.find((n) => n.pass === "opening")!;
    const clear = log.find((n) => n.clear)!;
    expect(clear.at - opening.at).toBeGreaterThanOrEqual(250);
  });

  test("names every page with the header's own name", async ({ page }) => {
    await watchPass(page);
    await ready(page, "/privacy");
    const names: string[] = [];
    for (const [href, path] of [["/philosophy", /\/philosophy$/], ["/why", /\/why$/], ["/coach", /\/coach$/], ["/team", /\/team$/], ["/locations", /\/locations$/], ["/contact", /\/contact$/]] as const) {
      await resetLog(page);
      await follow(page, href);
      await page.waitForURL(path);
      await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 3000 });
      names.push((await passLog(page)).find((n) => n.pass === "shut")?.name ?? "");
    }
    await resetLog(page);
    await page.locator(".site-head__home").click();
    await page.waitForURL((u) => u.pathname === "/");
    await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 4000 });
    names.push((await passLog(page)).find((n) => n.pass === "shut")?.name ?? "");
    expect(names).toEqual(["Philosophy", "Why coaching", "The coach", "Team", "Locations", "Contact", "Home"]);
  });

  test("the page's own opening waits for the passage, and a direct visit starts at once @motion", async ({ page }) => {
    // When Contact's photograph starts to open through the mark (its backdrop is added), the passage must
    // already have released the page (data-pass-clear), or be over.
    await page.addInitScript(() => {
      const seen: { clear: boolean; pass: string | null }[] = ((window as unknown as { __opened: typeof seen }).__opened = []);
      new MutationObserver((list) => {
        for (const m of list)
          for (const n of m.addedNodes)
            if (n instanceof HTMLElement && n.matches(".living__backdrop"))
              seen.push({ clear: document.documentElement.hasAttribute("data-pass-clear"), pass: document.documentElement.getAttribute("data-pass") });
      }).observe(document, { childList: true, subtree: true });
    });
    await ready(page, "/philosophy");
    await page.evaluate(() => (document.querySelector('.site-head a[href="/contact"]') as HTMLAnchorElement).click());
    await page.waitForURL(/\/contact$/);
    await page.waitForSelector(".page-head > .living__backdrop, .page-head > .living__rest.is-open", { state: "attached", timeout: 15_000 });
    const opened = await page.evaluate(() => (window as unknown as { __opened: { clear: boolean; pass: string | null }[] }).__opened);
    const contact = opened.at(-1)!;
    expect(contact.clear || contact.pass === "idle", JSON.stringify(opened)).toBe(true);
    // A direct visit has no passage to wait for.
    await page.goto("/contact");
    await page.waitForSelector(".page-head > .living__backdrop", { state: "attached", timeout: 15_000 });
  });

  test("the home film does not run behind the passage", async ({ page }) => {
    // The film's progress is the hero control's --played; at the moment the lock completes it has not moved.
    await page.addInitScript(() => {
      new MutationObserver(() => {
        if (document.documentElement.hasAttribute("data-pass-clear"))
          (window as unknown as { __playedAtClear?: string }).__playedAtClear ??= document.querySelector<HTMLElement>(".hero__toggle")?.style.getPropertyValue("--played") || "0";
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-pass-clear"] });
    });
    await ready(page, "/team");
    await page.locator(".site-head__home").click();
    await page.waitForURL((u) => u.pathname === "/");
    await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 4000 });
    const played = await page.evaluate(() => (window as unknown as { __playedAtClear?: string }).__playedAtClear);
    expect(Number(played ?? 0)).toBe(0);
  });

  test("the new page is at its top when it is uncovered", async ({ page }) => {
    await watchPass(page);
    await ready(page, "/philosophy");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight - innerHeight * 1.5));
    await page.waitForTimeout(300);
    await resetLog(page);
    await page.evaluate(() => (document.querySelector('.site-head a[href="/programs"]') as HTMLAnchorElement).click());
    await page.waitForURL(/\/programs$/);
    await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 3000 });
    const log = await passLog(page);
    const fromClear = log.slice(log.findIndex((n) => n.clear));
    expect(fromClear.length).toBeGreaterThan(0);
    expect(fromClear.map((n) => n.scrollY)).toEqual(fromClear.map(() => 0));
  });

  test("Back during the passage opens it within a second", async ({ page }) => {
    await watchPass(page);
    await ready(page, "/why");
    await ready(page, "/philosophy");
    await page.evaluate(() => (document.querySelector('.site-head a[href="/team"]') as HTMLAnchorElement).click());
    await expect(page.locator("html")).toHaveAttribute("data-pass", /closing|shut/);
    await page.goBack();
    await expect(page.locator("html")).toHaveAttribute("data-pass", /opening|idle/, { timeout: 1000 });
    await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 2000 });
    await expect(page).toHaveURL(/\/why$/);
  });

  test("a link that is sent on opens onto where it lands", async ({ page }) => {
    await watchPass(page);
    await ready(page, "/philosophy");
    // "/team/" is answered with a redirect to "/team".
    await page.evaluate(() => {
      const a = Object.assign(document.createElement("a"), { href: "/team/", textContent: "Team, with a slash" });
      a.id = "sent-on";
      document.querySelector("main")!.prepend(a);
    });
    await page.locator("#sent-on").click();
    await page.waitForURL(/\/team$/);
    await expectIdleAndClean(page);
  });

  test("sign-in, the C-Suite, new tabs and the page already shown get no passage", async ({ page, context }) => {
    await watchPass(page);
    await ready(page, "/programs");
    await resetLog(page);
    // The page already shown.
    await page.evaluate(() => (document.querySelector('.site-head a[href="/programs"]') as HTMLAnchorElement).click());
    await page.waitForTimeout(400);
    expect(phases(await passLog(page)).filter((p) => p !== "idle")).toEqual([]);
    // A modified click opens a new tab and leaves this page as it is.
    const popup = context.waitForEvent("page");
    await page.locator(".site-foot a[href='/privacy']").click({ modifiers: ["ControlOrMeta"] });
    await (await popup).close();
    expect(phases(await passLog(page)).filter((p) => p !== "idle")).toEqual([]);
    // The C-Suite button keeps its own arrival.
    await page.locator('[data-partner-link="c-suite"]').click();
    await page.waitForURL(/\/c-suite$/);
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-pass"))).toBeNull();
    // Sign in is an Operate page: a plain navigation.
    await ready(page, "/team");
    await resetLog(page);
    await page.evaluate(() => (document.querySelector('a.nav-signin[href="/login"]') as HTMLAnchorElement | null)?.click());
    await page.waitForURL(/\/login/);
    expect(phases(await passLog(page)).filter((p) => p && p !== "idle")).toEqual([]);
  });

  test("with reduced motion it is a short dim that lifts, with no picture", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await watchPass(page);
    await ready(page, "/philosophy");
    await page.locator(".site-foot a[href='/contact']").click();
    await page.waitForURL(/\/contact$/);
    await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 3000 });
    expect(phases(await passLog(page)).slice(-4)).toEqual(["closing", "shut", "opening", "idle"]);
    await page.evaluate(() => (document.documentElement.dataset.pass = "shut"));
    await expect(page.locator(".ccg-pass__stage")).toBeHidden();
    await expect(page.locator(".ccg-pass__sheet")).toBeHidden();
  });

  test("a passage paints each of its parts once and then only moves them @motion", async ({ page, browser }, testInfo) => {
    test.skip(!isChromium(browser), "measured through a Chromium trace");
    await ready(page, "/philosophy");
    test.skip(!(await page.locator(".site-nav").isVisible()), "the header's links are needed to start a passage without the menu's own motion in the trace");
    const cdp = await page.context().newCDPSession(page);
    const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
    const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: ".ccg-pass, .ccg-pass *" });
    const parts = new Set<number>();
    for (const nodeId of nodeIds) parts.add((await cdp.send("DOM.describeNode", { nodeId })).node.backendNodeId);

    await browser.startTracing(page, { categories: ["devtools.timeline"] });
    await page.locator('.site-nav a[href="/programs"]').click();
    await page.waitForURL(/\/programs$/);
    await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 3000 });
    const events = (JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: { name: string; ph: string; args?: { data?: { nodeId?: number } } }[] }).traceEvents;
    const paints = events.filter((e) => e.name === "Paint" && (e.ph === "X" || e.ph === "B") && parts.has(e.args?.data?.nodeId ?? -1));
    testInfo.annotations.push({ type: "paints of the passage's parts", description: String(paints.length) });
    // The moving parts (the sheet, the two Cs, the name, the ring, the stage and the passage itself as it
    // shows) are each painted when their layer is made. One repainted every frame would add some forty.
    expect(paints.length, "paints of the passage's parts during one passage").toBeLessThanOrEqual(12);

    // Measured into a page with no opening of its own: Philosophy's photographs opening alone take 8 passes
    // on a direct visit, with no passage (measured 11 Dec 2026), and would hide the passage's own cost.
    await ready(page, "/team");
    await page.waitForTimeout(1500);
    const back = await compositorDuring(browser, page, async () => {
      await page.locator(".site-foot a[href='/privacy']").click();
      await page.waitForURL(/\/privacy$/);
      await expect(page.locator("html")).toHaveAttribute("data-pass", "idle", { timeout: 3000 });
    });
    testInfo.annotations.push({ type: "compositor during a passage", description: JSON.stringify(back) });
    expect(back.passesMax, "offscreen passes in one frame of the passage").toBeLessThanOrEqual(4);
  });
});

test("without JavaScript a link is a plain navigation", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/philosophy");
  await page.locator(".site-foot a[href='/contact']").click();
  await page.waitForURL(/\/contact$/);
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-pass"))).toBeNull();
  await ctx.close();
});
