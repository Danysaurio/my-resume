// Run with Playwright and Chrome against a local production build on port 4816.
// The production hostname only unlocks the consent code. All requests are intercepted.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const site = "https://www.danizavala.com",
  local = "http://127.0.0.1:4816";
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--enable-unsafe-swiftshader"],
  });
  try {
    const ctx = await b.newContext({
      viewport: { width: 384, height: 699 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const p = await ctx.newPage();
    const errors = [],
      requests = [];
    p.setDefaultTimeout(9000);
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
    await ctx.route("**/*", async (r) => {
      const u = new URL(r.request().url());
      if (u.origin === site) {
        try {
          return await r.fulfill({
            response: await r.fetch({
              url: local + u.pathname + u.search,
              maxRedirects: 0,
            }),
          });
        } catch {
          return r.abort().catch(() => {});
        }
      }
      if (["www.googletagmanager.com", "www.clarity.ms"].includes(u.hostname)) {
        requests.push(u.hostname);
        return r.fulfill({
          contentType: "application/javascript",
          body: "",
          headers: { "access-control-allow-origin": "*" },
        });
      }
      return r.abort();
    });
    await ctx.addInitScript(() => {
      window.openCount = 0;
      window.open = (url) => {
        window.openCount++;
        window.openedQuote = url;
      };
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text) => {
            window.copiedQuote = text;
          },
        },
      });
      window.nativeMail = [];
      window.autoMail = [];
      window.addEventListener(
        "click",
        (e) => {
          const a = e.target.closest?.("a");
          if (a?.protocol === "mailto:") {
            window.nativeMail.push(!e.defaultPrevented);
            e.preventDefault();
          }
          if (a?.hostname && !a.hostname.endsWith("danizavala.com"))
            e.preventDefault();
        },
        true,
      );
      for (const type of ["click", "contextmenu"])
        document.addEventListener(
          type,
          (e) => {
            if (e.target.closest?.("a")?.protocol === "mailto:")
              window.autoMail.push(type);
          },
          true,
        );
    });
    const go = async (path) => {
      await p.goto(site + path, { waitUntil: "domcontentloaded" });
      await p.locator("[data-privacy] button").waitFor({ state: "attached" });
    };
    const button = (name) => p.getByRole("button", { name, exact: true });
    async function checkNoticeFocus() {
      const next = p.locator("#next");
      await next.evaluate((el) => {
        el.scrollIntoView({ block: "end", behavior: "instant" });
        el.focus({ preventScroll: true });
      });
      await p.waitForFunction(() => {
        const el = document.activeElement;
        const box = el.getBoundingClientRect();
        return (
          el.id === "next" &&
          [box.top + 1, box.bottom - 1].every((y) =>
            el.contains(document.elementFromPoint(box.x + box.width / 2, y)),
          )
        );
      });
    }
    async function checkNoticeAndError() {
      const viewport = p.viewportSize();
      await p.setViewportSize({ width: 568, height: 320 });
      await p.locator('#brief input[value="web"]').press("Space");
      for (let attempt = 0; attempt < 2; attempt++) {
        await p.locator("#next").press("Enter");
        await p.waitForFunction(() => {
          const field = document.activeElement;
          const hint = document.querySelector(
            '#goal-help .warning[data-active="true"]',
          );
          const question = field.labels?.[0];
          if (field.id !== "goal" || !question || !hint) return false;
          return [question, field, hint].every((el) => {
            const box = el.getBoundingClientRect();
            return [box.top + 1, box.bottom - 1].every((y) =>
              el.contains(document.elementFromPoint(box.x + box.width / 2, y)),
            );
          });
        });
      }
      assert.equal(await button("Rechazar").isVisible(), true);
      assert.equal(requests.length, 0);
      await p.setViewportSize(viewport);
    }
    const logs = async () =>
      p.evaluate(() =>
        window.dataLayer
          .filter((a) => a[0] === "event")
          .map((a) => [a[1], a[2]]),
      );
    const check = async (name, fields = {}, count = 1) => {
      const all = await logs(),
        matches = all.filter((a) => a[0] === name);
      assert.equal(matches.length, count, JSON.stringify(all));
      for (const [k, v] of Object.entries(fields))
        assert.equal(matches.at(-1)[1][k], v, JSON.stringify(all));
      assert.deepEqual(
        all.map((a) => a[0]),
        await p.evaluate(() =>
          window.clarity.q.filter((a) => a[0] === "event").map((a) => a[1]),
        ),
      );
      assert(!JSON.stringify(all).match(/@|mailto|danyzavala|utm_/));
    };
    async function testQuote(home, consent) {
      await go(home);
      await p.locator(".offer").nth(1).tap();
      const tap = (selector) => p.locator("#brief " + selector).tap();
      const fill = (key, value) => p.locator("#brief #" + key).fill(value);
      await p
        .locator('#brief input[value="3d"]:checked')
        .waitFor({ state: "attached" });
      await p.locator("#brief ol").scrollIntoViewIfNeeded();
      if (consent)
        await p.waitForFunction(() =>
          window.dataLayer.some((a) => a[1] === "quote_project_view"),
        );
      await tap('input[value="web"]');
      if (!consent) {
        await p.emulateMedia({ forcedColors: "active" });
        const selected = p.locator("#brief input:checked");
        assert.equal(
          await selected.evaluate((el) => getComputedStyle(el).opacity),
          "1",
        );
        await p.emulateMedia({ forcedColors: "none" });
        await fill("goal", "Automatización ".repeat(4));
        await tap("#next");
        assert.match(
          await p.locator("#quote-error").innerText(),
          /4 palabras distintas/,
        );
      }
      await fill("goal", " ".repeat(480) + "abc def ghi jkl mno pqr stu");
      assert.equal(
        await p.locator("#goal-help output").textContent(),
        "500 / 500",
      );
      if (!consent) {
        const expected = (await p.locator("#goal").inputValue()).trim().length;
        const help = await p.locator("#goal-help .regular").innerText();
        assert.match(help, new RegExp(`^${expected} de 40`));
        await tap("#next");
        assert.equal(await p.locator("#quote-error").innerText(), help);
      }
      await fill(
        "goal",
        "PrivateGoal A new web page for our small boutique hotel",
      );
      await tap("#next");
      if (!consent) {
        for (let attempt = 0; attempt < 2; attempt++) {
          await tap("#next");
          assert.equal(
            await p.evaluate(() => document.activeElement.id),
            "scope",
          );
          assert(
            await p.locator("#scope-help .alert").evaluate((el) => {
              const box = el.getBoundingClientRect();
              return box.top >= 0 && box.bottom <= innerHeight;
            }),
          );
        }
      }
      await fill("scope", " ".repeat(205) + "abc def ghi jkl mno pqr stu");
      assert.equal(
        await p.locator("#scope-help output").textContent(),
        "220 / 220",
      );
      await fill("scope", "PrivateScope online room reservations");
      await p.locator("#when").selectOption("2");
      if (!consent) {
        await fill("budget", "81,732.50");
        await tap("#next");
        assert.equal(
          await p.evaluate(() => document.activeElement.id),
          "budget",
        );
        assert.equal(await p.locator("#budget").inputValue(), "81,732.50");
      }
      await fill("budget", consent ? "81,732.00" : "$81,732");
      await fill("person", "PrivateName");
      await fill("company", "PrivateCompany");
      await fill("email", "invalid");
      await tap("#next");
      assert.equal(
        await p.locator("#email").getAttribute("aria-invalid"),
        "true",
      );
      assert.equal(
        await p
          .getByRole("textbox", { name: /^(Tu correo|Your email)$/ })
          .count(),
        1,
      );
      await fill("email", "private+customer@example.org");
      await tap("#next");
      await p.locator("#message").waitFor();
      assert.equal(
        await p
          .locator("[data-clarity-mask=true] #message[data-clarity-mask=true]")
          .count(),
        1,
      );
      await tap("#prev");
      await fill("person", "UpdatedName");
      await tap("#next");
      await tap("#edit");
      await tap("#next");
      await tap("#next");
      assert.equal(await p.locator('a[href*="wa.me"]').count(), 0);
      await tap("#copy");
      await p.waitForFunction(() => window.copiedQuote);
      await p.locator("#wa").dblclick();
      assert.equal(await p.evaluate(() => window.openCount), 1);
      const result = await p.evaluate(() => ({
        open: window.openedQuote,
        copy: window.copiedQuote,
        queues: JSON.stringify([window.dataLayer, window.clarity?.q]),
      }));
      const target = new URL(result.open);
      assert.equal(
        target.origin + target.pathname,
        "https://wa.me/5213311519434",
      );
      assert.equal(target.searchParams.get("text"), result.copy);
      assert.match(result.copy, /Daniel/);
      assert.match(result.copy, /UpdatedName/);
      assert.match(result.copy, /\$81,732 MXN/);
      assert.match(result.copy, /private\+customer@example.org/);
      assert.doesNotMatch(
        result.queues,
        /Private|UpdatedName|example\.org|81732|81,732|wa\.me|customer|%40/i,
      );
      if (!consent) {
        assert.equal(result.queues, "[null,null]");
        assert.equal(requests.length, 0);
        return;
      }
      const events = (await logs()).filter(
        ([, info]) => info.cta_location === "quote_form",
      );
      assert.deepEqual(
        events.map(([name]) => name),
        [
          "quote_project_view",
          "quote_start",
          "quote_service_select",
          "quote_project_complete",
          "quote_details_view",
          "quote_validation_error",
          "quote_details_complete",
          "quote_review_view",
          "quote_back",
          "quote_details_view",
          "quote_details_complete",
          "quote_review_view",
          "quote_edit",
          "quote_project_view",
          "quote_project_complete",
          "quote_details_view",
          "quote_details_complete",
          "quote_review_view",
          "quote_copy",
          "whatsapp_click",
        ],
      );
      await check("quote_validation_error", {
        form_step: "details",
        error_field: "email",
      });
      await check("quote_service_select", { service_name: "website" });
      await check("whatsapp_click", {
        form_step: "review",
        contact_method: "whatsapp",
        service_name: "website",
        funnel_stage: "contact_click",
      });
      console.log(
        home,
        "Quote steps, privacy, corrections and WhatsApp handoff OK",
      );
    }
    await go(
      "/?utm_source=instagram&utm_medium=social&utm_campaign=perfil&utm_content=12025550164&email=somebody%40example.org",
    );
    assert.equal(
      new URL(p.url()).search,
      "?utm_source=instagram&utm_medium=social&utm_campaign=perfil",
    );
    await p.evaluate(() =>
      window.dispatchEvent(
        new PageTransitionEvent("pageshow", { persisted: true }),
      ),
    );
    await button("Aceptar").waitFor();
    await checkNoticeFocus();
    await checkNoticeAndError();
    await p
      .locator(".offer")
      .first()
      .evaluate((a) => a.click());
    await p.waitForURL((url) => url.hash === "#contact-web");
    await p.goBack();
    assert.doesNotMatch(p.url(), /12025550164|example.org/);
    await button("Rechazar").click();
    await p.locator(".contact-email").tap();
    assert.equal(requests.length, 0);
    assert.equal(await p.evaluate(() => typeof window.gtag), "undefined");
    await testQuote(
      "/?utm_source=instagram&utm_medium=social&utm_campaign=perfil",
      false,
    );
    await button("Privacidad").click();
    await button("Aceptar").click();
    assert.match(
      await p.evaluate(
        () => window.dataLayer.find((a) => a[0] === "config")[2].page_location,
      ),
      /utm_source=instagram/,
    );

    await p.locator(".art").evaluate((a) => {
      a.onclick = (e) => e.preventDefault();
      a.click();
    });
    await check("project_open", {
      project_name: "catedral",
      cta_location: "hero",
    });
    for (const lang of ["", "/en"]) {
      const home = lang || "/";
      await testQuote(home, true);
      for (const [i, service_name] of [
        "website",
        "tour_3d",
        "app",
        "automation",
      ].entries()) {
        await go(home);
        await p.locator(".offer").nth(i).tap();
        await p.waitForFunction(() =>
          window.dataLayer.some((a) => a[1] === "contact_view"),
        );
        await p.locator(".contact-email").tap();
        await check("service_select", {
          service_name,
          cta_location: "services",
        });
        await check("contact_open", { service_name });
        await check("contact_view", { service_name });
        await check("email_click", {
          service_name,
          contact_method: "email",
          funnel_stage: "contact_click",
        });
        assert.deepEqual(
          await p.evaluate(() => [window.nativeMail, window.autoMail]),
          [[true], []],
        );
      }
      console.log(home, "four services OK");
      await go(home);
      await p.locator(".film-offer").tap();
      await check("service_select", { service_name: "ai_video" });
      await p.locator(".film").first().tap();
      await p.waitForFunction(() =>
        window.dataLayer.some((a) => a[1] === "sample_play"),
      );
      await p
        .locator("video")
        .evaluate((v) => v.dispatchEvent(new Event("playing")));
      await check("sample_play", { project_name: "mari-menu" });
      await p.locator("dialog .clip-quote").tap();
      await check("quote_click", {
        service_name: "ai_video",
        project_name: "mari-menu",
        cta_location: "video_player",
      });
      await p.locator("#contact .contact-links a").first().tap();
      await check("instagram_click", {
        service_name: "ai_video",
        funnel_stage: "contact_click",
      });
      console.log(home, "video, quote and Instagram OK");
      await go(home);
      await p.locator(".switch").nth(1).tap();
      await p.locator(".switch").nth(1).tap();
      await check("project_select", { project_name: "denticita" });
      await p.locator("#denticita .similar").tap();
      await p.locator(".contact-email").tap();
      await check("email_click", {
        service_name: "app",
        project_name: "denticita",
      });
      await p.locator(".hero a.btn").tap();
      await p.locator(".contact-email").tap();
      await check(
        "email_click",
        { service_name: "general", project_name: "none" },
        2,
      );
      for (const [slug, path, sel] of [
        [
          "ingen",
          lang ? "/en/projects/ingen" : "/proyectos/ingen",
          ".client-close.button",
        ],
        ["catedral", lang + "/catedral", ".tour-quote"],
      ]) {
        await go(path);
        await check("project_view", { project_name: slug });
        if (slug === "catedral") {
          await p
            .locator("nav button")
            .first()
            .evaluate((a) => a.click());
          await check("tour_interaction", { project_name: slug });
        }
        // Snapshot the outgoing event during the same click, before the document unloads.
        const outgoing = p.waitForEvent("console", {
          predicate: (msg) => msg.text().startsWith("quote:"),
        });
        await p.locator(sel).evaluate((a) =>
          a.addEventListener(
            "click",
            () => {
              const last = window.dataLayer.at(-1);
              console.log(
                "quote:" + JSON.stringify([last[1], last[2].project_name]),
              );
            },
            { once: true },
          ),
        );
        await Promise.all([
          p.waitForURL((url) => url.hash.startsWith("#contact"), {
            waitUntil: "domcontentloaded",
          }),
          p.locator(sel).evaluate((a) => a.click()),
        ]);
        assert.deepEqual(JSON.parse((await outgoing).text().slice(6)), [
          slug === "ingen" ? "quote_click" : "tour_quote_click",
          slug,
        ]);
        await p.locator("[data-privacy] button").waitFor({ state: "attached" });
        await p.locator("#contact .contact-links a").nth(1).tap();
        await check("linkedin_click", {
          project_name: slug,
          contact_method: "linkedin",
          funnel_stage: "contact_click",
        });
        console.log(path, "project → quote → contact OK");
      }
    }
    await go("/cv");
    await p.locator("a.mail").evaluate((a) => a.click());
    await check("email_click", { funnel_stage: "career" });
    await go(
      "/?utm_source=instagram&utm_content=reel_catedral_01&email=test%40example.org#contact-3d",
    );
    assert.equal(
      new URL(p.url()).search,
      "?utm_source=instagram&utm_content=reel_catedral_01",
    );
    await p
      .locator('#brief input[value="3d"]:checked')
      .waitFor({ state: "attached" });
    const draft = "This project needs a new quote for our hotel";
    await p.locator("#goal").fill(draft);
    await p.locator(".offer").first().tap();
    await p
      .locator('#brief input[value="web"]:checked')
      .waitFor({ state: "attached" });
    await p.locator("#next").tap();
    for (const event of ["quote_project_view", "quote_start"]) {
      assert.deepEqual(
        (await logs())
          .filter(([n]) => n === event)
          .map(([, fields]) => fields.service_name),
        ["tour_3d", "website"],
      );
    }
    await p.locator(".hero a.btn").tap();
    await p.waitForFunction(
      () => document.querySelector("#brief").dataset.topic === "",
    );
    assert.equal(await p.locator("#brief input:checked").count(), 0);
    assert.equal(await p.locator("#goal").inputValue(), draft);
    await p.locator('#brief input[value="apps"]').tap();
    await p.locator("#next").tap();
    await p.locator("#scope").fill("PrivateScope appointment reminders");
    await p.locator("#email").fill("test@example.org");
    await button("Privacidad").click();
    await button("Rechazar").click();
    const before = await logs();
    assert.equal(
      await p.locator("#scope").inputValue(),
      "PrivateScope appointment reminders",
    );
    assert.equal(await p.locator("#email").inputValue(), "test@example.org");
    await p.locator("#person").fill("PrivateName");
    await p.locator("#prev").tap();
    assert.deepEqual(await logs(), before);
    assert.equal(
      await p.evaluate(() => window["ga-disable-G-4CWMKYHGMS"]),
      true,
    );
    assert.equal(await p.evaluate(() => window.clarity.q.at(-1)[0]), "stop");
    await button("Privacidad").click();
    await button("Aceptar").click();
    await p.locator("#next").tap();
    assert.equal(await p.locator("#person").inputValue(), "PrivateName");
    assert.equal(
      await p.evaluate(
        () => window.dataLayer.filter((e) => e[0] === "config").length,
      ),
      1,
    );
    await go("/catedral?foto&calma&vista=2&email=private%40example.org");
    const params = new URL(p.url()).searchParams;
    assert(
      params.has("foto") &&
        params.has("calma") &&
        params.get("vista") === "2" &&
        !params.has("email"),
    );
    // Photo mode intentionally hides all controls. Test the consent UI in the normal viewer.
    await go("/catedral?calma&vista=2");
    await button("Privacidad").evaluate((b) => b.click());
    await button("Rechazar").evaluate((b) => b.click());
    await button("Privacidad").evaluate((b) => b.click());
    await button("Aceptar").evaluate((b) => b.click());
    await check("project_view", { project_name: "catedral" });
    await button("Privacidad").evaluate((b) => b.click());
    await button("Rechazar").evaluate((b) => b.click());
    await go("/");
    await p.locator(".contact-email").tap();
    assert.equal(await p.evaluate(() => typeof window.gtag), "undefined");
    // Unlike viewport zoom, text enlargement can require the compact menu on desktop.
    for (const home of ["/", "/en"]) {
      for (const width of [1440, 1024, 390, 320]) {
        await p.setViewportSize({ width, height: 900 });
        await go(home);
        await p.evaluate(async () => {
          await document.fonts.ready;
          const sizes = Array.from(
            document.querySelectorAll("body *:not(svg, svg *)"),
            (el) => [el, parseFloat(getComputedStyle(el).fontSize)],
          );
          for (const [el, size] of sizes) el.style.fontSize = size * 2 + "px";
        });
        if (width === 1440) {
          const talk = await p.locator(".top .btn").boundingBox();
          assert(talk && talk.x >= 0 && talk.x + talk.width <= width);
        }
        assert(await p.locator(".hamburger").isVisible());
        await p.waitForFunction(
          (w) => document.documentElement.scrollWidth <= w,
          width,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "CV isolated, consent withdrawal, text scaling and quote accessibility OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
