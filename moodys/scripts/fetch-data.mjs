// Refresh data/data.json + data/data.csv from Visa's live graphic, and re-embed it in index.html.
// Usage: node scripts/fetch-data.mjs   (Node 18+, no dependencies)
// The Visa page ships its data inside a browserify bundle as two modules:
// "./content.json" (copy) and "./data.json" (the 70 countries). We locate them by
// the bundle's own require map and evaluate ONLY those object literals in an empty sandbox.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import url from 'node:url';
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const BUNDLE = 'https://usa.visa.com/etc.clientlibs/rvcom/rvcom-clientlibs/rvcom/interactiveGraphics.min.js';
const src = await (await fetch(BUNDLE)).text();
const id = (name) => { const m = src.match(new RegExp(`"\\.\\.?/${name}\\.json":(\\d+)`)); if (!m) throw new Error(`${name}.json not found in bundle`); return m[1]; };
function literal(n) {
  const key = `,${n}:[function(l,K,k){K.exports=`; let i = src.indexOf(key);
  if (i < 0) throw new Error(`module ${n} not found`); i += key.length;
  let depth = 0, j = i, q = null;
  for (; j < src.length; j++) { const c = src[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === '{' || c === '[') depth++; else if (c === '}' || c === ']') { if (--depth === 0) { j++; break; } } }
  return vm.runInNewContext('(' + src.slice(i, j) + ')', Object.create(null), { timeout: 500 });
}
const raw = literal(id('data'));
const nn = (v) => (v === -1 ? null : v);
const countries = raw.map((r) => ({
  name: r.name, market: r.country_category === 'Developed' ? 'Developed' : 'Emerging',
  gdp_bn: r.contribution_to_gdp_total, gdp_pct: r.contribution_to_gdp_pc_total,
  gdp_by_year: [1, 2, 3, 4].map((y) => r[`contribution_to_gdp_year${y}`]),
  jobs_k: r.contribution_to_employment_total,
  jobs_by_year: [1, 2, 3, 4].map((y) => r[`contribution_to_employment_year${y}`]),
  population: r.population, happiness_rank: nn(r.happiness_index_rank), happiness_score: nn(r.happiness_index_score),
}));
// Integrity checks: yearly GDP must sum to the total, yearly jobs must average to the total.
for (const c of countries) {
  const g = c.gdp_by_year.reduce((a, b) => a + b, 0), e = c.jobs_by_year.reduce((a, b) => a + b, 0) / 4;
  if (Math.abs(g - c.gdp_bn) > 0.03 || Math.abs(e - c.jobs_k) > 0.05) console.warn('check failed:', c.name);
}
const file = path.join(root, 'data/data.json');
const prev = JSON.parse(fs.readFileSync(file, 'utf8'));
prev.meta.retrieved = new Date().toISOString().slice(0, 10);
const out = { meta: prev.meta, countries };
fs.writeFileSync(file, JSON.stringify(out, null, 1));
const head = 'name,market,gdp_bn_2016_19,gdp_pct_avg,gdp_bn_2016,gdp_bn_2017,gdp_bn_2018,gdp_bn_2019,jobs_k_avg,jobs_k_2016,jobs_k_2017,jobs_k_2018,jobs_k_2019,population_2019,happiness_rank,happiness_score';
const esc = (s) => (/[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
fs.writeFileSync(path.join(root, 'data/data.csv'), [head, ...countries.map((c) => [esc(c.name), c.market, c.gdp_bn, c.gdp_pct, ...c.gdp_by_year, c.jobs_k, ...c.jobs_by_year, c.population, c.happiness_rank ?? '', c.happiness_score ?? ''].join(','))].join('\n') + '\n');
for (const f of ['index.html', 'versions/spec.html', 'versions/editorial.html']) {
  const html = path.join(root, f);
  if (!fs.existsSync(html)) continue;
  const page = fs.readFileSync(html, 'utf8').replace(/(<script type="application\/json" id="dataset">)[\s\S]*?(<\/script>)/, `$1${JSON.stringify(out).replace(/</g, '\\u003c')}$2`);
  fs.writeFileSync(html, page);
}
console.log(`Updated ${countries.length} countries/regions · total $${countries.reduce((a, c) => a + c.gdp_bn, 0).toFixed(1)}bn`);
