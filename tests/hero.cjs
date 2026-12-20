// Compare offline snapshots using the same 300 ms sampling window as browser.cjs.
const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const dir = process.env.RTI_WORK;
const baseline = process.argv.includes("--before");
const runName = baseline ? "before" : "after";
const results = [];
(async () => {
  const browser = await chromium.launch({channel:"chrome", headless:true});
  try {
    for (const [width,height] of [[320,700],[390,700],[768,900],[1440,900],[1920,1080]]) {
      const page = await browser.newPage({viewport:{width,height}, reducedMotion:"reduce", serviceWorkers:"block"});
      const requests = [];
      await page.route("**/*", route => {
        const url = new URL(route.request().url());
        if (url.origin !== "https://rti.invalid") return route.abort();
        const file = url.pathname.slice(1);
        const source = baseline && ["index.html","services.css"].includes(file) ? path.join(dir,file) : file;
        requests.push({file,bytes:fs.statSync(source).size});
        return route.fulfill({path:path.resolve(source)});
      });
      await page.goto("https://rti.invalid/index.html");
      await page.waitForTimeout(300);
      const bytes = requests.reduce((sum,r)=>sum+r.bytes,0);
      const hero = requests.filter(r=>/^images\/(hero-|fleet-)/.test(r.file));
      assert.equal(hero.length,1,JSON.stringify(requests));
      const metrics = await page.evaluate(() => {
        const el = selector => document.querySelector(selector);
        const box = selector => el(selector).getBoundingClientRect();
        const img = el(".vehicle");
        const r = box(".vehicle"), banner = box(".photo");
        const first = box(".photo .eyebrow"), actions = box(".photo .actions");
        const limit = box(".contact-bar").height ? box(".contact-bar").top : innerHeight;
        return {
          loaded:img.complete && !!img.naturalWidth,
          clear:first.top >= box(".mast").bottom && actions.bottom < limit,
          overflow:document.documentElement.scrollWidth > innerWidth,
          ratio:r.width/r.height,
          // Source landmarks encompass the outer edges of all four vehicles.
          framed:r.x+r.width*.255 >= 0 && r.right-r.width*.03 <= innerWidth &&
            r.y+r.height*.19 >= banner.y && r.y+r.height*.86 <= banner.bottom,
          buttonBottom:Math.round(actions.bottom), bannerBottom:Math.round(banner.bottom)
        };
      });
      assert(metrics.loaded && metrics.clear && !metrics.overflow,JSON.stringify(metrics));
      if (!baseline) {
        assert(metrics.framed && Math.abs(metrics.ratio-1.5)<.01,JSON.stringify(metrics));
        assert(hero[0].file.endsWith(".avif"));
        await page.screenshot({path:path.join(dir,"homepage-"+width+".png")});
        await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
        const issues = await page.evaluate(async () => (await axe.run()).violations.map(v=>v.id));
        assert.deepEqual(issues,[]);
      }
      results.push({width,height,...hero[0],...metrics,totalBytes:bytes});
      console.log(width,hero[0].file,hero[0].bytes,bytes,metrics.buttonBottom,metrics.bannerBottom);
      await page.close();
    }
    fs.writeFileSync(path.join(dir,runName+".json"),JSON.stringify(results,null,2));
  } finally {await browser.close();}
})();
