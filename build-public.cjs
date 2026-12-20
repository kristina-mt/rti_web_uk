// Netlify publishes only a freshly created directory of reviewed, hash-pinned files.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const entries = Object.entries(require("./public-files.json"));
assert.equal(entries.length, 536);
const output = path.join(__dirname, "public");
fs.mkdirSync(output);
for (const [file, digest] of entries) {
  assert(/^(?:[a-z0-9-]+\.html|en\/thanks\.html|images\/[a-z0-9.-]+\.(?:avif|webp|svg|jpg|png)|script\.js|favicon\.ico|sitemap\.xml|robots\.txt|(?:services|styles)\.css)$/.test(file));
  const src = path.join(__dirname, file);
  assert.equal(fs.realpathSync(src), src);
  const bytes = fs.readFileSync(src);
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), digest, file);
  const target = path.join(output, file);
  fs.mkdirSync(path.dirname(target), {recursive:true});
  fs.writeFileSync(target, bytes, {flag:"wx"});
}
console.log("Verified and assembled", entries.length, "public RTi files.");
