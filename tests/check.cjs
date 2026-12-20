const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const assert = require("node:assert/strict");
const {spawnSync, execFileSync} = require("node:child_process");
const {parse} = require("parse5");
const read = f => fs.readFileSync(f,"utf8").replace(/\r\n/g,"\n");
const origin = "https://www.rtiautolocksmith.co.uk";
const routes = read("url-inventory.txt").trim().split("\n");
assert.equal(new Set(routes).size,1026);
for (let route of routes) {
  if (route === "/") route = "/index.html";
  if (!path.extname(route)) route += ".html";
  assert(fs.existsSync(route.slice(1)),route);
}
const files = ["index.html", ...Object.keys(JSON.parse(read("generated-files.json")))];
const additions = ["truck-hgv-locksmith.html", "motorcycle-scooter-locksmith.html",
  "ecu-automotive-electronics.html", "commercial-fleet-locksmith.html"];
const journeys = new Set();
const home = read("index.html");
for (const f of additions) {
  assert(!files.includes(f) && home.includes('href="'+f+'"'),f);
  assert(!read(f).includes("googletagmanager"));
}
const ecu = read(additions[2]).toLowerCase();
for (const topic of ["ecu diagnostics","ecu repair","ecu cloning","ecu programming","vehicle module repair",
  "module matching and programming","immobiliser repair","ecu remapping","mobile ecu services","workshop ecu services",
  "car ecu services","van ecu services","truck &amp; hgv ecu services","motorcycle ecu services",
  "commercial vehicle electronics","customer enquiries and quotations","frequently asked questions"])
  assert(ecu.includes(topic),topic);
const specialistURL = f => "https://rtiautolocksmith.co.uk/" + f.slice(0,-5);
const sitemap = read("sitemap.xml");
assert.equal(files.length,502);
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort(),
  files.map(f => origin + "/" + (f === "index.html" ? "" : f)).concat(additions.map(specialistURL)).sort());
for (const f of ["sitemap.xml","robots.txt","index.html"]) {
  const prior = execFileSync("git",["show","bac7441:"+f],{encoding:"utf8"}).replace(/\r\n/g,"\n");
  if (f === "index.html") {
    assert(prior.includes("phone_conversion_number") && !home.includes("phone_conversion_number"));
    assert(!home.includes("GeoCoordinates") && !home.includes('"openingHours"'));
  } else if (f === "sitemap.xml") {
    assert(sitemap.startsWith(prior.split("</urlset>")[0]));
  } else assert.equal(read(f),prior);
}

const messages = new Set();
for (const file of [...files,...additions,"privacy.html","terms.html","en/thanks.html"]) {
  const text = read(file);
  assert(!/googletagmanager|google-analytics|doubleclick|gtag\s*\(|dataLayer|AW-\d+|phone_conversion|\b(?:localStorage|sessionStorage|indexedDB)|document\.cookie|<iframe|streetAddress|postalCode|latitude|longitude/i.test(text),file);
  assert(!/manufactur(?!er)|we make, cut|can you make (a )?spare|selected (?:van|ECU|motorcycle|smart)|selected support for lost|ECU support/i.test(text),file);
  assert(text.includes("07850 671304") && text.includes("tel:+447850671304"),file);
  const elements = [];
  function visit(n) {
    if (n.tagName) elements.push({ tag:n.tagName, a:Object.fromEntries(n.attrs.map(a=>[a.name,a.value])), node:n });
    for (const child of n.childNodes||[]) visit(child);
  }
  visit(parse(text,{onParseError:e=>assert.fail(file+" "+e.code+" line "+e.startLine)}));
  const select = tag => elements.filter(e=>e.tag===tag);
  const ids = elements.map(e=>e.a.id).filter(Boolean);
  assert.equal(new Set(ids).size,ids.length,file);
  for (const {a} of elements) {
    const link = a.href || a.src;
    if (!link) continue;
    const url = new URL(link,origin+"/"+file);
    if (url.protocol==="tel:") assert.equal(link,"tel:+447850671304");
    if (url.hostname==="wa.me") {
      assert.equal(url.origin+url.pathname,"https://wa.me/447850671304");
      assert(url.searchParams.get("text")?.startsWith("Hello RTi"));
      if (file==="index.html" || additions.includes(file))
        journeys.add(url.searchParams.get("text"));
    }
    if (url.origin!==origin) continue;
    if (url.hash) {
      const target = url.pathname.slice(1)||"index.html";
      assert(read(target).includes('id="'+url.hash.slice(1)+'"'),file+" "+link);
    }
    assert(!link.includes("mail-in-form.pdf"));
    assert(fs.existsSync(url.pathname.slice(1)||"index.html"),file+" "+link);
  }
  assert.equal(select("h1").length,1,file);
  const foot=text.split("<footer>")[1].split("</footer>")[0];
  for(const path of ["/privacy.html","/terms.html"]) assert(foot.includes('href="'+path+'"'),file);
  assert(foot.includes("10434182") && foot.includes("Based in Wigan, England. Mobile locksmith services. Workshop visits by prior arrangement only."),file);
  const body=text.split("<body>")[1];
  assert(!/city-page|locations-page|hero-logo|section-fade-left|service-shortcuts|manufactur(?!er)|selected (?:van|motorcycle|ECU)/i.test(body),file);
  for (const selector of ["mast","contact-bar","brand","foot","nav-links"])
    assert.equal(elements.filter(e=>e.a.class?.split(" ").includes(selector)).length,1,file+" "+selector);
  for (const entry of [...additions,"locations.html","mailto:rtiautolocksmith@gmail.com","07850 671304"])
    assert(body.includes(entry),file+" "+entry);
  assert(body.includes("24/7 emergency assistance"));
  if (file.endsWith("-auto-locksmith.html") || file==="index.html") {
    assert.equal(select("small").length,5);
    assert(body.includes("service-icons.svg#bike"));
  }
  for (const {a} of select("script")) if(a.type!=="application/ld+json")
    assert.equal(a.src,file==="en/thanks.html"?"/script.js":"script.js",file);
  if (["privacy.html","terms.html"].includes(file)) {
    assert.equal(select("title").length,1);
    assert(text.includes("<time datetime=") && !/localhost|private review|pending approval/i.test(text));
    continue;
  }
  if (file==="en/thanks.html") {assert(text.includes('content="noindex, nofollow"')); continue;}
  assert.equal(select("title").length,1);
  assert(select("meta").some(e=>e.a.name==="robots" && e.a.content==="index, follow"));
  assert.equal(select("link").find(e=>e.a.rel==="canonical").a.href,additions.includes(file) ? specialistURL(file) : origin+"/"+(file==="index.html"?"":file));
  for (const {a} of select("img")) assert(+a.width && +a.height && "alt" in a,file);
  const schemas = select("script").filter(e=>e.a.type==="application/ld+json").map(e=>JSON.parse(e.node.childNodes[0].value));
  for (const schema of schemas.filter(s=>s["@type"]==="FAQPage")){
    const content = node => node.value ?? (node.childNodes||[]).map(content).join("");
    const answers = select("details").filter(e=>e.a.class!=="dropdown").map(e=>content(e.node).replace(/\s+/g," ").trim());
    for(const entry of schema.mainEntity)
      assert(answers.some(s=>s.replace(/\s/g,"")===(entry.name+entry.acceptedAnswer.text).replace(/\s/g,"")),file+" "+entry.name);
    if(file!=="index.html") assert.equal(answers.length,schema.mainEntity.length,file);
  }
  if (additions.includes(file)) {
    assert.equal(schemas[0]["@type"],"Service");
    assert.equal(schemas[0].url,specialistURL(file));
    assert.equal(schemas[0].provider.telephone,"+447850671304");
    assert.equal(schemas[0].provider["@type"],"Locksmith");
    assert(schemas[0].serviceType && schemas[0].areaServed);
  } else assert.equal(schemas[0].telephone,"+447850671304");
  assert(schemas.every(s=>s["@type"] && s["@context"]==="https://schema.org"));
  const bar = select("nav").find(e=>e.a.class==="contact-bar");
  const controls = bar.node.childNodes.filter(n=>n.tagName==="a").map(n=>n.attrs.find(a=>a.name==="href").value);
  assert.equal(controls.length,2);
  assert.equal(controls[0],"tel:+447850671304");
  assert(controls[1].startsWith("https://wa.me/447850671304?text="));
  if (file.endsWith("-wigan.html")) messages.add(controls[1]);
}
assert.equal(messages.size,9);
assert(journeys.size>=7);
console.log("502 existing + 4 new pages + legacy, 1026 paths,",journeys.size,"message variants. Both legal pages and all 509 footers checked.");

// All mutation tests use a fresh temporary copy.
const dir = fs.mkdtempSync(path.join(os.tmpdir(),"rti-generator-"));
for (const f of [...files,...additions,"generate-pages.js","layout.cjs","content-overrides.json","generated-files.json","sitemap.xml"])
  fs.copyFileSync(f,path.join(dir,f));
const run = (...args) => spawnSync(process.execPath,["generate-pages.js",...args],{cwd:dir,encoding:"utf8"});
const dry = run();
assert.equal(dry.status,0,dry.stderr);
assert.match(dry.stdout,/0 changed$/m);
const city = "wigan-auto-locksmith.html", service = "training-wigan.html";
const target = f => path.join(dir,f);
const prior = read(target(city));
fs.writeFileSync(target("content-overrides.json"),JSON.stringify({[city]:"Test <escaped>",[service]:"Test service"}));
assert.match(run("--dry-run").stdout,/2 changed/);
assert.equal(read(target(city)),prior);
fs.appendFileSync(target(service),"manual edit");
assert.match(run("--write").stderr,/Protected local edit/);
assert.equal(read(target(city)),prior);
assert(read(target(service)).endsWith("manual edit"));
fs.copyFileSync(service,target(service));
assert.equal(run("--write").status,0);
assert(read(target(city)).includes("Test &lt;escaped&gt;") && read(target(service)).includes("Test service"));
assert.match(run().stdout,/ 0 changed/);
for (const f of additions) assert.equal(read(target(f)),read(f));
console.log("Dry run, collision prevention, overrides and repeatability passed",dir);
