// Verify that crawler discovery matches the generated, indexable HTML.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] || "_site";
const siteUrl = (process.env.SITE_URL || "https://cromwellhaus.com").replace(/\/$/, "");
const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const robots = readFileSync(join(root, "robots.txt"), "utf8");
const unescapeXml = (s) => s.replace(/&(?:amp|lt|gt|quot|apos|#39);/g, (entity) => ({
  "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&#39;": "'",
})[entity]);
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => unescapeXml(m[1]));
const submitted = new Set(locs);
assert(locs.length > 0, "Sitemap must not be empty");
assert.equal(submitted.size, locs.length, "Duplicate sitemap URL");
assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
assert(robots.split(/\r?\n/).includes(`Sitemap: ${siteUrl}/sitemap.xml`), "robots.txt must advertise the sitemap");
assert(!/^Disallow:\s*\S/m.test(robots.replace(/^Disallow:[ \t]*$/gm, "")), "robots.txt must not block public HTML");

const expected = new Set();
let excluded = 0;
for (const file of readdirSync(root, { recursive: true }).filter((p) => p.endsWith(".html"))) {
  const html = readFileSync(join(root, file), "utf8");
  const path = "/" + file.replace(/(^|\/)index\.html$/, "$1");
  const url = siteUrl + path;
  const noindex = /<meta\s+name="robots"\s+content="[^"]*\bnoindex\b/i.test(html);
  const redirect = /<meta\s+http-equiv="refresh"/i.test(html);
  if (noindex || redirect || path === "/404.html") {
    assert(!submitted.has(url), `Excluded URL in sitemap: ${url}`);
    if (path === "/404.html") assert(noindex, "The directly accessible 404.html must be noindex");
    excluded++;
    continue;
  }
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  assert.equal(canonical?.[1], url, `Incorrect or missing canonical for ${file}`);
  expected.add(url);
}
assert.deepEqual([...submitted].sort(), [...expected].sort(), "Sitemap must contain exactly the indexable, canonical pages");
console.log(`${submitted.size} canonical URLs in sitemap; ${excluded} excluded HTML files; robots.txt verified`);
