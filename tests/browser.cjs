// Run from the repository root. Route every browser request to disk or abort it.
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const out = process.env.RTI_WORK;
const pilots = ["index","wigan-auto-locksmith","blackburn-auto-locksmith","locations","car-key-programming-blackburn","ecu-services-bolton","motorcycle-key-assistance-preston"];
const pages = process.env.RTI_PILOT ? pilots : ["privacy","terms","car-key-programming-blackburn","van-key-replacement-wigan","en/thanks","index", "truck-hgv-locksmith", "motorcycle-scooter-locksmith", "ecu-automotive-electronics",
  "commercial-fleet-locksmith", "locations", "wigan-auto-locksmith", "blackburn-auto-locksmith",
  "car-key-replacement-wigan", "training-wigan", "ecu-services-bolton", "motorcycle-key-assistance-preston"];
async function run(browser, root, name, width, js, baseline = false) {
  const page = await browser.newPage({ viewport: {width, height: width < 400 ? 700 : 900},
    javaScriptEnabled: js, reducedMotion: "reduce", serviceWorkers: "block" });
  let bytes = 0;
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== "https://rti.invalid") { errors.push(url.origin); return route.abort(); }
    const file = path.join(root, url.pathname.slice(1) || "index.html");
    if (!fs.existsSync(file)) { errors.push(url.pathname); return route.abort(); }
    bytes += fs.statSync(file).size;
    return route.fulfill({ path: file });
  });
  await page.goto("https://rti.invalid/" + name + ".html");
  await page.waitForTimeout(300);
  if (width === 390 && js) {
    console.log(baseline ? "Phase 2" : name, bytes, "bytes", await page.evaluate(() =>
      performance.getEntriesByType("resource").filter(e => e.name.includes("/images/")).map(e => e.name.split("/").pop())));
  }
  if (baseline) return page.close();
  const bar = page.locator(".contact-bar");
  assert.equal(await bar.isVisible(), width < 768);
  assert.deepEqual(errors, []);
  assert.equal((await page.context().cookies()).length,0);
  assert.deepEqual(await page.evaluate(async () => [localStorage.length,sessionStorage.length,(await indexedDB.databases()).length]),[0,0,0]);
  assert.equal(await page.locator(".number").textContent(),"07850 671304");
  assert.equal(await page.locator(".number").getAttribute("href"),"tel:+447850671304");
  const problems = await page.evaluate(() => {
    const issues = [];
    const banner = document.querySelector(".eyebrow");
    if (banner && banner.getBoundingClientRect().top < document.querySelector(".mast").getBoundingClientRect().bottom) issues.push("hero overlap");
    if ([...document.querySelectorAll(".cards .icon")].some(icon=>icon.getBoundingClientRect().width && !icon.querySelector("use").getBBox().width)) issues.push("empty icon");
    if (document.documentElement.scrollWidth > innerWidth) issues.push("overflow", ...[...document.querySelectorAll("*")].filter(e => e.getBoundingClientRect().right > innerWidth+1).slice(0,4).map(e => e.tagName + "." + e.className));
    for (const e of document.querySelectorAll("main section, main article, main h1")) {
      if (+getComputedStyle(e).opacity === 0 || !e.offsetHeight) issues.push("invisible section");
    }
    const nav = document.querySelector(".contact-bar");
    if (nav.offsetHeight) {
      for (const link of nav.querySelectorAll("a")) {
        const r = link.getBoundingClientRect();
        if (r.height < 44 || r.right > innerWidth || r.bottom > innerHeight || link.scrollWidth > link.clientWidth) issues.push("button size");
      }
      const last = document.querySelector("footer") || document.querySelector("main");
      if (last.getBoundingClientRect().bottom + scrollY + nav.offsetHeight > document.documentElement.scrollHeight + 1) issues.push("bottom covered");
    }
    if (getComputedStyle(document.documentElement).scrollBehavior !== "auto") issues.push("reduced motion");
    if ([...document.images].some(img=>img.loading!=="lazy" && !img.naturalWidth)) issues.push("unloaded image");
    return issues;
  });
  if (problems.length) {console.log(name,width,js,problems);process.exitCode = 1;}
  if (js && [390,1440].includes(width)) {
    if (out) await page.screenshot({path: path.join(out, name.replace("/","-") + "-" + width + ".png")});
    if (width === 390 || width === 1440) {
      await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
      const result = await page.evaluate(async () => (await axe.run()).violations.map(v => [v.id,v.nodes[0].target,v.nodes.length]));
      if (result.length) {console.log(name, result);process.exitCode = 1;}
    }
  }
  if (await page.locator("#hamburger").count() && width <= 1140) {
    if (js) {
      await page.focus("#hamburger");
      await page.keyboard.press("Enter");
      assert.equal(await page.getAttribute("#hamburger","aria-expanded"), "true");
      await page.keyboard.press("Tab");
      assert(await page.locator("#navLinks summary:focus").count());
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      assert(await page.locator("#navLinks a:focus").count());
      const rect = await page.locator("#navLinks").boundingBox();
      if (width < 768) assert(rect.y + rect.height <= (await bar.boundingBox()).y);
      await page.keyboard.press("Escape");
      assert(await page.locator("#navLinks summary:focus").count());
      await page.keyboard.press("Escape");
      assert(await page.locator("#hamburger:focus").count());
      assert(!await page.locator("#navLinks").isVisible());
    } else assert(await page.locator("#navLinks").isVisible());
  }
  if (name === "index" && js) {
    for (const anchor of ["key-replacement","lockout","training","postalService","ecu-services"]) {
      await page.locator("#"+anchor).evaluate(e=>e.scrollIntoView());
      const rect = await page.locator("#"+anchor).boundingBox();
      assert(rect.y >= (await page.locator(".mast").boundingBox()).height-1,anchor);
      if (out && [390,1440].includes(width) && ["key-replacement","lockout","training"].includes(anchor))
        await page.screenshot({path:path.join(out,anchor+"-"+width+".png")});
    }
    for (const img of await page.locator('img[loading="lazy"]').all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(i=>i.decode());
    }
  }
  if(js && width===1440){
    for(const group of await page.locator("#navLinks summary").all()){
      await group.press("Enter");
      await page.keyboard.press("Tab");
      assert(await page.locator("#navLinks a:focus").count());
      await page.keyboard.press("Escape");
      assert(await group.evaluate(el=>document.activeElement===el));
    }
  }
  if (js && width === 390 && name === "index") {
    for (const [url, prompt] of [
      ["#key-replacement","car key"], ["#lockout","Emergency"], ["#training","Training"],
      ["truck-hgv-locksmith.html","Truck"], ["motorcycle-scooter-locksmith.html","Motorcycle"],
      ["ecu-automotive-electronics.html","ECU"], ["commercial-fleet-locksmith.html","Commercial"]
    ]) {
      await page.goto("https://rti.invalid/index.html");
      await page.locator("#hamburger").click();
      if (url!=="#training")
        await page.locator("#navLinks summary").nth(url.startsWith("commercial")?1:0).click();
      await page.locator('#navLinks a[href="'+url+'"]').click();
      await page.waitForURL("**/*"+url);
      const target = url.startsWith("#") ? url : ".banner";
      const message = await page.locator(target+" .chat").getAttribute("href");
      assert(new URL(message).searchParams.get("text").includes(prompt),message);
      await page.waitForFunction(href=>document.querySelector(".contact-bar .chat").href === href,
        message, {timeout:3000});
      assert.equal(await page.locator(target+" .call").getAttribute("href"),"tel:+447850671304");
      assert(!await page.locator("#navLinks").isVisible());
    }
    console.log("Seven mobile enquiry paths passed without activating contacts");
  }
  await page.close();
}
(async () => {
  const browser = await chromium.launch({channel: "chrome", headless: true});
  try {
    
    for (const name of pages) for (const width of [320,390,768,1440]) {
      await run(browser,process.cwd(),name,width,true);
      if (width === 320) await run(browser,process.cwd(),name,width,false);
    }
    console.log(pages.length*5,"page checks complete",pages.length*2,"axe scans");
  } finally { await browser.close(); }
})();
