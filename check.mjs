import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createServer } from "vite";
await mkdir("test-results", { recursive: true });
const server = await createServer({ server: { port: 5197 } });
await server.listen();
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector(".label:visible");
  async function shot(n) {
    await p.waitForTimeout(1600);
    await p.screenshot({ path: "test-results/" + n + ".jpg" });
  }
  async function verifyOverview() {
    assert.equal(await p.locator(".label:visible").count(), 6);
    assert.equal(await p.isVisible("aside"), false);
    const labels = await p.locator(".label").evaluateAll((nodes) =>
      nodes.map((n) => {
        const r = n.getBoundingClientRect();
        return (
          r.left >= 0 &&
          r.right <= innerWidth &&
          r.top >= 0 &&
          r.bottom <= innerHeight &&
          n.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          )
        );
      }),
    );
    assert.ok(
      labels.every(Boolean),
      "Every monument label must be visible and clickable",
    );
  }
  await shot("home");
  await verifyOverview();
  assert.equal(await p.textContent("#home"), "Dhammaan");
  await p.click("#entrance");
  await shot("entrance");
  assert.equal(await p.textContent("#villa"), "Villa Somalia");
  await p.click("#light");
  await shot("entrance-evening");
  await p.click("#light");
  await p.click("#villa");
  await shot("presidency");
  assert.equal(await p.textContent("#villa"), "Iridda Villa");
  await p.click("#villa");
  await shot("villa-gate");
  assert.equal(await p.textContent("#villa"), "Waddada");
  await p.click("#light");
  await shot("villa-gate-sunset");
  await p.click("#light");
  await p.click("#villa");
  await shot("street");
  assert.equal(await p.textContent("#villa"), "Villa Somalia");
  await p.click("#home");
  await p.waitForTimeout(1600);
  await verifyOverview();
  for (let i = 1; i <= 6; i++) {
    await p.click("nav button:nth-child(" + i + ")");
    await shot("test" + i);
    assert.ok(await p.isVisible("aside"));
    const before = await p.getAttribute(".gallery img", "src");
    await p.click("#next");
    if ([1, 3, 6].includes(i)) {
      await shot("reference" + i);
      assert.equal(
        await p.locator(".gallery img").evaluate((img) => img.naturalWidth),
        i === 3 ? 335 : i === 6 ? 619 : 675,
      );
    }
    assert.notEqual(await p.getAttribute(".gallery img", "src"), before);
    if (i === 2) {
      await shot("sayid-angle");
      await p.click("#next");
      await shot("sayid-rider");
      assert.equal(
        await p.getAttribute(".gallery img", "src"),
        "/sayidka-rider.png",
      );
      await p.click("#prev");
    }
    if (i === 3) {
      assert.equal(before, "/xaawo-garden.png");
      assert.equal(
        await p.getAttribute(".gallery img", "src"),
        "/xaawo-plaza.png",
      );
      assert.equal(
        await p
          .locator('a[href*="sketchfab.com/3d-models/xaawo-taako"]')
          .count(),
        1,
      );
      for (const view of [
        "street",
        "profile",
        "archive",
        "front",
        "side",
        "back",
        "detail",
        "face",
        "poster",
      ]) {
        await p.click("#next");
        await shot("xaawo-" + view);
        assert.equal(
          await p.getAttribute(".gallery img", "src"),
          "/xaawo-" + view + ".png",
        );
      }
      for (const [view, photo] of [
        ["base", "archive"],
        ["stairs", "street"],
        ["reverse", "street"],
      ]) {
        await p.click("#xaawo-base");
        await shot("xaawo-" + view);
        assert.equal(
          await p.getAttribute(".gallery img", "src"),
          "/xaawo-" + photo + ".png",
        );
        assert.doesNotMatch(
          await p.textContent(".gallery small"),
          /Naqshad|Model/,
        );
      }
      await p.click("#xaawo-path");
      await shot("xaawo-plaza");
      assert.equal(
        await p.getAttribute(".gallery img", "src"),
        "/xaawo-plaza.png",
      );
      await p.click("#light");
      await shot("xaawo-evening");
      await p.click("#light");
      await p.click("#xaawo-path");
      await shot("xaawo-ramp");
      await p.click("#xaawo-view");
      await p.click("#next");
    }
    if (i === 4) {
      for (const name of [
        "figure",
        "column",
        "wall",
        "night",
        "ceremony",
        "carpet",
      ]) {
        assert.equal(
          await p.getAttribute(".gallery img", "src"),
          "/dhagaxtuur-" + name + ".png",
        );
        await shot("dhag-" + name);
        if (name !== "carpet") await p.click("#next");
      }
      await p.click("#dhag-figure");
    }
    if (i === 5) {
      assert.equal(before, "/axmed-rider.png");
      assert.equal(
        await p.getAttribute(".gallery img", "src"),
        "/axmed-plaza.png",
      );
      await p.click("#axmed-rider");
      await shot("axmed-shield");
      await p.click("#prev");
      await shot("axmed-sword");
      await p.click("#next");
      await p.click("#axmed-rider");
    }
    if (i === 6) {
      await p.click("#next");
      await shot("gate");
      await p.click("#next");
      await shot("ceremony");
      await p.click(".founders");
    }
    await p.click("#prev");
    assert.equal(await p.getAttribute(".gallery img", "src"), before);
  }
  await p.click("#en");
  assert.equal(await p.textContent("h2"), "Somali Youth League");
  await p.click("#light");
  await shot("sunset");
  await p.click("#home");
  await p.click("#light");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("mobile");
  await verifyOverview();
  assert.equal(await p.textContent("#home"), "View all");
  await p.click("nav button:nth-child(4)");
  await shot("mobile-dhag");
  await p.click("#dhag-figure");
  await shot("mobile-dhag-figure");
  await p.click("nav button:nth-child(5)");
  await shot("mobile-axmed");
  await p.click("#axmed-rider");
  await shot("mobile-axmed-rider");
  await p.click("nav button:nth-child(2)");
  await shot("mobile-sayid");
  await p.click("#rider");
  await shot("mobile-rider");
  await p.click("nav button:nth-child(3)");
  await shot("mobile-detail");
  await p.click("#xaawo-base");
  await shot("mobile-xaawo-base");
  await p.click("#xaawo-base");
  await shot("mobile-xaawo-stairs");
  await p.click("#xaawo-path");
  await shot("mobile-xaawo-path");
  await p.click("#xaawo-face");
  await shot("mobile-xaawo-face");
  await p.click("#xaawo-face");
  await p.click("#next");
  await shot("mobile-xaawo-side");
  await p.click("#next");
  await shot("mobile-xaawo-back");
  await p.click("#xaawo-view");
  await shot("mobile-xaawo-full");
  await p.click("nav button:nth-child(6)");
  await shot("mobile-syl");
  await p.click(".founders");
  await shot("mobile-founders");
  await p.click("#home");
  await shot("mobile-overview");
  await verifyOverview();
  await p.click("#entrance");
  await shot("mobile-entrance");
  assert.equal(await p.textContent("#villa"), "Villa Somalia");
  await p.click("#villa");
  await shot("mobile-presidency");
  assert.equal(await p.textContent("#villa"), "Villa gate");
  await p.click("#villa");
  await shot("mobile-villa-gate");
  assert.equal(await p.textContent("#villa"), "Street");
  await p.click("#villa");
  await shot("mobile-street");
  await p.click("nav button:first-child");
  await shot("mobile-daljirka");
  await p.click("#entrance");
  await p.waitForTimeout(1500);
  await p.mouse.click(195, 388);
  await p.waitForTimeout(1600);
  await verifyOverview();
  await p.setViewportSize({ width: 844, height: 390 });
  await shot("landscape-overview");
  await verifyOverview();
  await p.setViewportSize({ width: 1024, height: 680 });
  await shot("tablet-overview");
  await verifyOverview();
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  await server.close();
}
