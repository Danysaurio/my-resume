// Run with Node 24, Chrome and Playwright against the local production build.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const sharp = require("sharp");
const { siteOrigin: site } = require("../src/arcade/site.mjs");
const {
  projectSlugs,
  experimentPages,
  pagePath,
} = require("../src/arcade/projects.ts");
const posts = require("../src/app/_guides/content/posts.json");
const services = require("../src/app/_guides/content/services.json");
const local = "http://127.0.0.1:4816";
const paths = (lang) => ({
  blog: pagePath(lang, "blog"),
  ...Object.fromEntries(
    Object.entries(posts).map(([id, p]) => [
      id,
      pagePath(lang, "blog") + "/" + p.slug[lang],
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(services).map(([id, p]) => [
      id,
      (lang === "es" ? "/servicios/" : "/en/services/") + p.slug[lang],
    ]),
  ),
});
async function read(path) {
  const response = await fetch(local + path, { redirect: "error" });
  assert.equal(response.status, 200, path);
  return response.text();
}

async function seo() {
  const robots = await read("/robots.txt");
  assert.ok(
    robots.includes("Allow: /") &&
      robots.includes("Sitemap: " + site + "/sitemap.xml"),
  );
  const sitemap = await read("/sitemap.xml");
  const entries = new Map(
    [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => [
      block.match(/<loc>(.*?)<\/loc>/)[1],
      block,
    ]),
  );
  const portfolio = [undefined, "cv", ...projectSlugs, ...experimentPages];
  const pairs = [
    ...portfolio.map((slug) => [pagePath("es", slug), pagePath("en", slug)]),
    ...Object.keys(paths("es")).map((id) => [
      paths("es")[id],
      paths("en")[id],
      id,
    ]),
  ];
  assert.equal(sitemap.match(/<loc>/g).length, pairs.length * 2);
  assert.equal(entries.size, pairs.length * 2);
  for (const [es, en, id] of pairs) {
    for (const [lang, path] of Object.entries({ es, en })) {
      const html = (await read(path)).replaceAll(
        'href="' + site + '"',
        'href="' + site + '/"',
      );
      assert.ok(
        html.includes('<html lang="' + lang + '"') &&
          html.includes('<link rel="canonical" href="' + site + path + '"'),
        path,
      );
      for (const [key, alt] of Object.entries({ es, en, "x-default": es })) {
        const link = '="' + key + '" href="' + site + alt + '"';
        assert.ok(
          entries.get(site + path)?.includes("hreflang" + link),
          path + " sitemap " + key,
        );
        assert.ok(html.includes("hrefLang" + link), path + " hreflang " + key);
      }
      if (!id) continue;
      const type =
        id === "blog" ? "Blog" : posts[id] ? "BlogPosting" : "Service";
      const data = [
        ...html.matchAll(
          /<script type="application\/ld\+json">(.*?)<\/script>/gs,
        ),
      ]
        .map((m) => JSON.parse(m[1]))
        .find((s) => s["@type"] === type);
      assert.equal(data?.url, site + path, path);
      if (posts[id] || services[id]) {
        const reviewed = (posts[id] || services[id]).reviewedOn;
        const copy =
          services[id]?.[lang] ||
          require("../src/app/_guides/content/" + id + ".json")[lang];
        assert.ok(
          entries
            .get(site + path)
            .includes("<lastmod>" + reviewed + "</lastmod>"),
          path,
        );
        assert.equal(data.description, copy.description);
        const lead = html.match(/<h1>.*?<\/h1><p>(.*?)<\/p>/s)?.[1];
        assert.equal(
          lead?.replace(/<[^>]*>/g, ""),
          (copy.intro || copy.deck).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
          path + " server-rendered answer",
        );
        if (posts[id]) {
          assert.equal(data.datePublished, posts[id].publishedOn);
          assert.ok(data.datePublished <= reviewed, path);
          assert.ok(
            html.includes(
              'property="article:published_time" content="' +
                data.datePublished +
                '"',
            ),
            path,
          );
          assert.equal(data.dateModified, reviewed);
          assert.equal(data.headline, copy.title);
          assert.ok(
            html.includes(
              'property="article:modified_time" content="' + reviewed + '"',
            ),
            path,
          );
          assert.ok(html.includes('<time dateTime="' + reviewed + '"'), path);
        }
      }
      assert.ok(
        html.includes('property="og:image" content="' + data.image + '"'),
      );
      const { width, height } = await sharp(
        "public" + new URL(data.image).pathname,
      ).metadata();
      assert.deepEqual([width, height], [1200, 630]);
      if (id === "blog")
        for (const url of Object.values(paths(lang)))
          assert.ok(html.includes('href="' + url + '"'), url);
    }
  }
  console.log(
    entries.size,
    "canonical pages, sitemap, languages, schema and guide covers OK",
  );
}

async function exercise(page, id, lang) {
  const output = page.locator("output").first();
  const en = lang === "en",
    urls = paths(lang);
  const href = async (selector, url) => {
    assert.equal(
      await page.locator(selector).first().getAttribute("href"),
      url,
    );
  };
  if (posts[id]) {
    await href(".about a", pagePath(lang, "ingen"));
    assert.equal(
      await page.locator(".signature time").getAttribute("datetime"),
      posts[id].reviewedOn,
    );
  }
  if (id === "ia")
    await href(
      '.copy a[href$="#diseno"]',
      pagePath(lang, "menudigitales") + "#diseno",
    );
  if (id === "3d") await href(".title p a", en ? "/en/catedral" : "/catedral");
  if (id === "videos") await href(".copy p a", pagePath(lang, "ingen"));
  if (id === "contratar") await href(".context a", urls.ia + "#ejemplo");
  if (id === "elegir") {
    assert.equal(await page.locator(".sheet tr").count(), 5);
    assert.match(
      await page.locator(".sheet").innerText(),
      en ? /Booking link/ : /Enlace de reservas/,
    );
    await href(".copy p a", pagePath(lang, "denticita"));
  }
  if (id === "procesos" || id === "pedidos-con-ia") {
    const file =
      "/guides/" +
      (id === "procesos" ? "log" : "worksheet") +
      "-" +
      lang +
      ".tsv";
    await href("a[download]", file);
    assert.ok((await read(file)).trim().split("\n").length >= 6, file);
    if (id === "procesos")
      assert.match(
        await page.locator(".formula + .tool").innerText(),
        /10.5 h/,
      );
  }
  if (id === "costos" || id === "precio-video") {
    const table = page.locator("table");
    assert.equal(await table.locator("caption time").count(), 1);
    assert.equal(await table.locator('a[href^="https://"]').count(), 2);
    assert.match(await table.innerText(), en ? /Third-party/ : /terceros/);
    const content = await table.innerText();
    const providers =
      id === "costos"
        ? ["YAST Digital", "Loto Creatives", "44,700", "45,000"]
        : ["Jesús Nieto", "Pixelio", "3,500", "15,500"];
    for (const term of providers) assert.ok(content.includes(term), term);
  }
  if (id === "blog") {
    await page.setViewportSize({ width: 375, height: 812 });
    const heading = page.locator("h1");
    const search = page.getByRole("searchbox");
    const cards = page.locator(".cards article");
    const checkHeading = async () => {
      assert.equal(await heading.count(), 1);
      assert.equal(await heading.isVisible(), true);
      assert.equal(
        await heading.innerText(),
        lang === "es" ? "IA aplicada a negocios" : "Applied AI for business",
      );
    };
    await checkHeading();
    assert.equal(await cards.count(), Object.keys(posts).length);
    assert.equal(await page.locator(".tool").count(), 0);
    assert.equal(await cards.first().locator("h2").count(), 1);
    assert.equal(
      await cards.first().locator("a").getAttribute("href"),
      paths(lang).costos,
    );
    const explore = page.locator('.results a[href="#articulos"]');
    assert.match(await explore.innerText(), /9/);
    for (const item of [search, page.locator(".topics"), explore]) {
      const bounds = await item.boundingBox();
      assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 812);
    }
    for (const button of await page.locator(".topics button").all()) {
      const box = await button.boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44);
    }
    assert.ok((await cards.first().boundingBox()).y < 812);
    await page.locator(".topics button").nth(1).click();
    assert.equal(
      await page.locator(".cards article").count(),
      Object.values(posts).filter((p) => p.topic === 1).length,
    );
    await checkHeading();
    await search.fill("CAF-12");
    assert.equal(await cards.count(), 1);
    assert.match(await page.getByRole("status").innerText(), /^1 /);
    await checkHeading();
    await search.fill("zzzzzzzzz");
    await page.locator(".empty").waitFor();
    await checkHeading();
    await page.locator(".results button").click();
    assert.equal(await search.inputValue(), "");
    assert.ok(await search.evaluate((el) => el.matches(":focus")));
    assert.equal(await cards.count(), Object.keys(posts).length);
    await checkHeading();
    await explore.click();
    assert.ok(
      await page.locator("#articulos").evaluate((el) => el.matches(":focus")),
    );
    await page.keyboard.press("Tab");
    assert.ok(
      await cards
        .first()
        .locator("a")
        .evaluate((el) => el.matches(":focus")),
    );
    await page.keyboard.press("Enter");
    await page.waitForURL(local + paths(lang).costos);
    await page.locator('.tool[data-tool="budget"]').waitFor();
    assert.equal(await page.locator('.tool[data-tool="budget"]').count(), 1);
    await page.locator(".tool input").first().fill("22222");
    assert.match(await output.innerText(), /57,022/);
    assert.equal(page.url(), local + paths(lang).costos);
  }
  if (id === "costos") {
    assert.match(await output.innerText(), /44,700/);
    assert.match(await output.innerText(), /YAST Digital/);
    await page.locator(".tool input").last().fill("1");
    assert.match(await output.innerText(), /12,800/);
    assert.doesNotMatch(
      await output.innerText(),
      /YAST Digital|Loto Creatives/,
    );
    await page.locator(".resetTool").click();
    assert.match(await output.innerText(), /44,700/);
  }
  if (id === "procesos") assert.match(await output.innerText(), /10.5 h/);
  if (id === "precio-video") assert.match(await output.innerText(), /7,750/);
  if (["contratar", "elegir"].includes(id)) {
    const before = await output.innerText();
    await page.locator("select").first().selectOption({ index: 1 });
    assert.notEqual(await output.innerText(), before);
  }
  if (id === "642-pedidos") {
    await href(".title p a", pagePath(lang, "menudigitales") + "#impacto");
    await href(".calc + .context a", urls.ia);
    await href(
      ".calc + .context a:last-child",
      pagePath(lang) + "#contact-apps",
    );
    assert.match(
      await output.innerText(),
      en ? /Estimated time saved/ : /Ahorro simulado/,
    );
    assert.match(await output.innerText(), /7 h 49/);
    await page.locator(".calc input").nth(2).fill("100");
    assert.equal(
      await page.locator(".calc + a").getAttribute("href"),
      "#paso-3",
    );
  }
  if (id === "pedidos-con-ia" || id === "ia") {
    const active = page.locator('.inbox button[aria-pressed="true"]');
    assert.equal(await active.innerText(), id === "ia" ? "2" : "1");
    await page.locator(".inbox button").first().click();
    assert.equal(await active.innerText(), "1");
    const next = page.locator(".inbox button").nth(1);
    await next.click();
    assert.equal(await next.getAttribute("aria-pressed"), "true");
  }
  if (id === "guadalajara-en-3d") {
    const range = page.locator("input[type=range]");
    await range.press("Home");
    assert.equal(await page.locator(".badge.old").isVisible(), false);
  }
  if (["video-con-ia", "videos", "precio-video"].includes(id)) {
    await page.locator(".watch button").nth(2).click();
    await page.waitForFunction(
      () => document.querySelector("video").currentTime >= 20,
    );
    await page.locator("video").evaluate((v) => v.pause());
  }
}
async function checkPages(browser, lang) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(local + "/")
      ? r.continue()
      : r.abort(),
  );
  const urls = paths(lang);
  await page.goto(local + pagePath(lang), { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  assert.match(
    await page.title(),
    lang === "es" ? /Automatización con IA/ : /AI automation/,
  );
  assert.match(
    await page.locator('meta[name="description"]').getAttribute("content"),
    /Guadalajara/,
  );
  const intro = page.locator(".lead p a");
  assert.equal(await intro.getAttribute("href"), urls.ia);
  await intro.click();
  await page.waitForURL(local + urls.ia);
  await page.locator(".inbox").waitFor();
  await page.goto(local + pagePath(lang), { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  const nav = page.locator(".site-menu nav");
  const blog = nav.locator('a[href="' + urls.blog + '"]');
  const toggle = nav.locator(".toggle");
  const more = nav.locator('[popovertarget="nav-more"]:visible');
  const cv = nav.locator('a[href="' + pagePath(lang, "cv") + '"]');
  const talk = nav.locator(".talk");
  const servicesButton = nav.locator('[popovertarget="nav-services"]');
  const alternate = paths(lang === "en" ? "es" : "en");
  const checkNav = async (path) => {
    const items = await nav
      .locator("a:visible,button:visible")
      .evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect();
          return [r.left, r.right, r.width, r.height];
        }),
      );
    assert.ok(
      items.every(
        ([left, right, width, height], i) =>
          left >= 0 &&
          right <= page.viewportSize().width &&
          width >= 44 &&
          height >= 44 &&
          (!i || items[i - 1][1] <= left),
      ),
      path + " " + JSON.stringify(items),
    );
    assert.ok(await blog.isVisible(), path);
    assert.ok(await talk.isVisible(), path);
  };
  assert.equal(
    await page.locator(".service-pages a").count(),
    Object.keys(services).length,
  );
  for (const width of [
    320, 360, 369, 375, 390, 541, 608, 609, 768, 992, 993, 1024, 1280, 1440,
  ]) {
    await page.setViewportSize({ width, height: 820 });
    // Let the resize event close the previous layout before opening the new menu.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => resolve())),
    );
    const label = lang + " navigation at " + width;
    await checkNav(label);
    await more.press("Enter");
    await cv.waitFor();
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(
        () => document.activeElement.closest("[popover]")?.id,
      ),
      "nav-more",
      label,
    );
    const bounds = await nav.locator("#nav-more").boundingBox();
    assert.ok(
      bounds.x >= 0 &&
        bounds.x + bounds.width <= width &&
        bounds.y + bounds.height <= 820,
      label,
    );
    assert.equal(await more.getAttribute("aria-expanded"), "true", label);
    await page.keyboard.press("Escape");
    await cv.waitFor({ state: "hidden" });
    assert.ok(await more.evaluate((b) => b.matches(":focus")), label);
  }
  await servicesButton.press("ArrowDown");
  await nav.locator("#nav-services a").first().waitFor();
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute("href")),
    urls.ia,
  );
  await page.keyboard.press("Escape");
  assert.ok(await servicesButton.evaluate((b) => b.matches(":focus")));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await more.click();
  const motion = nav.locator(".motion-key");
  await motion.click();
  assert.ok(
    await page.locator("html").evaluate((el) => el.classList.contains("quiet")),
  );
  await motion.click();
  assert.ok(
    await page
      .locator("html")
      .evaluate((el) => !el.classList.contains("quiet")),
  );
  await page.mouse.click(30, 320);
  await cv.waitFor({ state: "hidden" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 844, height: 390 });
  await toggle.click();
  await nav.locator("summary").click();
  await nav.locator(".locale").scrollIntoViewIfNeeded();
  assert.ok(
    await nav
      .locator(".locale")
      .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
  );
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await blog.click();
  await page.waitForURL(local + urls.blog);
  for (const [id, path] of Object.entries(urls)) {
    await page.goto(local + path, { waitUntil: "domcontentloaded" });
    await page.waitForSelector('script[src="/measurement.js"]', {
      state: "attached",
    });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("h1").count(), 1, path);
    for (const selector of [".locale-short", ".locale"])
      assert.equal(
        await nav.locator(selector).getAttribute("href"),
        alternate[id],
      );
    assert.equal(
      await talk.getAttribute("href"),
      pagePath(lang) +
        "#contact" +
        (id === "blog" ? "" : "-" + (posts[id]?.service || id)),
    );
    assert.equal(await nav.locator(".primary [aria-current]").count(), 1);
    for (const width of [1440, 360, 844]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 800 });
      await checkNav(path + " " + width);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      assert.equal(overflow, 0, path + " width " + width);
    }
    if (id !== "blog") {
      const quote = pagePath(lang) + "#contact-" + (posts[id]?.service || id);
      assert.equal(
        await page.locator("main .btn").last().getAttribute("href"),
        quote,
        path,
      );
    }
    try {
      await exercise(page, id, lang);
    } catch (e) {
      console.error(path);
      throw e;
    }
  }
  await toggle.click();
  await nav.locator("summary").click();
  await nav.locator('.subs a[href="' + urls.ia + '"]').click();
  await page.waitForURL(local + urls.ia);
  await toggle.click();
  await nav.locator(".locale").click();
  await page.waitForURL(local + alternate.ia);
  await talk.click();
  await page.waitForURL(
    local + pagePath(lang === "en" ? "es" : "en") + "#contact-ia",
  );
  await page
    .locator('#brief input[value="ia"]:checked')
    .waitFor({ state: "attached" });
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    lang,
    "navigation, guide pages, filters, calculators and examples OK",
  );
}
(async () => {
  await seo();
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const lang of ["es", "en"]) await checkPages(browser, lang);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
