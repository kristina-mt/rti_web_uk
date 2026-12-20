// No page generation. Prints a diff summary by default. Write requires a matching snapshot digest.
const fs = require("node:fs"), crypto = require("node:crypto"), ui = require("./layout.cjs");
const files = ["index.html","motorcycle-scooter-locksmith.html","ecu-automotive-electronics.html",
  "truck-hgv-locksmith.html","commercial-fleet-locksmith.html","en/thanks.html"];
const read = f => fs.readFileSync(f,"utf8");
const planned = files.map(file => {
  const source = read(file);
  const wa = source.split('<nav class="contact-bar"')[1].match(/href="(https:\/\/wa.me\/[^"]+)"/)[1];
  const nested = file.includes("/");
  function paths(text) {
    if (file==="index.html") return text.replaceAll('href="/#','href="#');
    return nested ? text.replace(/(src|href)="(?![\/#]|https:|tel:|mailto:)/g,'$1="/') : text;
  }
  const main = source.match(/<main id="main">[\s\S]*?<\/main>/)[0];
  const content = file==="index.html" ? main.replace(/<div class="cards">[\s\S]*?<\/div>/, ui.cards("#key-replacement","#lockout")) : main;
  const output = source.replace(/<body>[\s\S]*?<\/body>/, () =>
    `<body>
${paths(ui.header)}
  ${content}
${paths(ui.footer)}
${paths(ui.bar(wa))}
</body>`);
  if (!output.includes(content) || !fs.lstatSync(file).isFile() || fs.lstatSync(file).nlink !== 1) throw Error(file);
  return {file,source,output};
});
const token = crypto.createHash("sha256").update(JSON.stringify(planned)).digest("hex");
const changed = planned.filter(p=>p.source!==p.output);
console.log("Shared shell",changed.map(p=>p.file),"review token",token);
if (process.argv[2]==="--write") {
  if(process.argv[3]!==token || planned.some(p=>read(p.file)!==p.source)) throw Error("Review changed pages again");
  for (const p of changed) fs.writeFileSync(p.file,p.output);
}
