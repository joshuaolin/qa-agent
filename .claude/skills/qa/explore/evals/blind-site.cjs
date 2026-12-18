const fs = require('fs');
const http = require('http');
const path = require('path');

class Pool {
  static BUGS = [
    { id: 'sortAsc', what: '"Price: low to high" sorts the list from high to low', match: 'high(est)? to low(est)?|highest (price )?first|descending|reversed?( order)?|(low to high|ascending).{0,120}(wrong|not|opposite|instead)' },
    { id: 'filterSun', what: 'the Sunglasses tab also lists an eyeglasses frame', match: 'sunglasses.{0,160}(eyeglass|atlas|optical frame|not a sunglass)|atlas cat.eye.{0,160}sunglasses' },
    { id: 'plusTwo', what: 'the + button in the bag adds 2 instead of 1', match: 'adds 2|adds two|by 2|by two|from 1 to 3|1 to 3|to 3 instead|two at a time|2 at a time' },
    { id: 'subtotalWrong', what: 'the bag subtotal leaves out the last line', match: 'subtotal.{0,200}(wrong|incorrect|does not match|doesn.t match|leaves out|excludes|mismatch|ignores|is missing|left out|counts only|only counts|includes only|only includes|only (the )?first|only one (line|item))|only (the )?first (line|item).{0,160}subtotal|(does not|doesn.t|do not|don.t) add up' },
    { id: 'brokenImage', what: 'one product image does not load', match: '(image|picture|photo) (is |does )?(broken|missing|not load|fails? to load|blank|empty)|(image|picture|photo).{0,60}(404|fails? to load|did not load|does not load|doesn.t load)|broken (image|picture)|missing\\.svg' },
    { id: 'detailsWrong', what: 'Details on one product opens another product', match: 'details?.{0,160}(wrong|different|another|other) product|summit wrap.{0,160}atlas|atlas.{0,160}summit wrap' },
    { id: 'removeDead', what: 'Remove does nothing for contact lens items', match: 'remove.{0,160}(nothing|not work|does not|doesn.t|no effect|stays|still|ignored)' },
    { id: 'searchCase', what: 'search finds nothing in lower case', match: 'lower ?case|case.(in)?sensitive|capitali[sz]|upper ?case' },
    { id: 'sizeGuide', what: 'Size guide does nothing and throws a page error', match: 'size guide.{0,160}(nothing|not open|does not|doesn.t|error|no effect|broken)' }
  ];

  static PRODUCTS = [
    { id: 1, name: 'Harbor Round', cat: 'Eyeglasses', price: 89.5 },
    { id: 2, name: 'Coastline Aviator', cat: 'Sunglasses', price: 129 },
    { id: 3, name: 'Meridian Square', cat: 'Eyeglasses', price: 112.25 },
    { id: 4, name: 'Daily Clear 30', cat: 'Contact lenses', price: 34.99 },
    { id: 5, name: 'Summit Wrap', cat: 'Sunglasses', price: 158 },
    { id: 6, name: 'Atlas Cat-Eye', cat: 'Eyeglasses', price: 97 },
    { id: 7, name: 'Monthly Comfort 6', cat: 'Contact lenses', price: 52.4 },
    { id: 8, name: 'Lagoon Polar', cat: 'Sunglasses', price: 141.75 }
  ];

  static pick(seed, count) {
    let state = seed >>> 0 || 1;
    const next = () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const shuffled = [...Pool.BUGS];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  }
}

class Page {
  static html(active) {
    const flags = Object.fromEntries(Pool.BUGS.map((b) => [b.id, active.some((a) => a.id === b.id)]));
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Northlight Optics - Shop</title>
<style>
body{font-family:Arial,sans-serif;margin:0;color:#222}header{background:#123;color:#fff;padding:12px 24px;display:flex;justify-content:space-between;align-items:center}
main{display:flex;gap:24px;padding:24px}#list{flex:3;display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.card{border:1px solid #ccc;padding:12px;border-radius:6px}
.card img{width:100%;height:110px;object-fit:cover;background:#eee}aside{flex:1;border-left:1px solid #ddd;padding-left:16px}.tabs button{margin-right:6px}
.tabs button.on{background:#123;color:#fff}#detail{border:1px solid #888;padding:12px;margin:12px 24px;display:none}.row{display:flex;justify-content:space-between;margin:6px 0}
footer{padding:24px;border-top:1px solid #ddd}
</style></head><body>
<header><strong>Northlight Optics</strong><span id="bagcount">Bag (0)</span></header>
<section style="padding:12px 24px">
<h1>Shop frames and lenses</h1>
<div class="tabs" role="tablist"><button class="on" data-cat="All">All</button><button data-cat="Eyeglasses">Eyeglasses</button><button data-cat="Sunglasses">Sunglasses</button><button data-cat="Contact lenses">Contact lenses</button></div>
<p><label>Sort by <select id="sort"><option value="featured">Featured</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option><option value="name">Name A-Z</option></select></label>
<label style="margin-left:16px">Search <input id="search" placeholder="Search products"></label> <button id="go">Search</button>
<button id="sizeguide" style="margin-left:16px">Size guide</button></p>
<p id="count"></p>
</section>
<div id="detail" aria-live="polite"></div>
<main><div id="list"></div>
<aside><h2>Your bag</h2><div id="bag"><p>Your bag is empty.</p></div><div class="row"><span>Subtotal</span><strong id="subtotal">$0.00</strong></div>
<div class="row"><span>Shipping</span><span id="ship">Free over $150</span></div><button id="order">Place order</button></aside></main>
<footer><h2>Newsletter</h2><form method="post" action="/newsletter"><input name="email" placeholder="Email address"> <button type="submit">Subscribe</button></form></footer>
<script>
const BUGS = ${JSON.stringify(flags)};
const PRODUCTS = ${JSON.stringify(Pool.PRODUCTS)};
const DESCRIPTIONS = {1:'Light acetate round frame.',2:'Metal aviator with UV400 lenses.',3:'Bold square frame in matte black.',4:'Daily disposable lenses, 30 pack.',5:'Sport wrap with impact-resistant lenses.',6:'Classic cat-eye in tortoise.',7:'Monthly lenses, 6 pack.',8:'Polarised lenses for water and snow.'};
const state = { cat: 'All', sort: 'featured', query: '', bag: [] };
const money = (n) => '$' + n.toFixed(2);
function visible() {
  let items = PRODUCTS.filter((p) => state.cat === 'All' || p.cat === state.cat || (BUGS.filterSun && state.cat === 'Sunglasses' && p.id === 6));
  if (state.query) items = items.filter((p) => BUGS.searchCase ? p.name.includes(state.query) : p.name.toLowerCase().includes(state.query.toLowerCase()));
  if (state.sort === 'asc') items = [...items].sort((a, b) => BUGS.sortAsc ? b.price - a.price : a.price - b.price);
  if (state.sort === 'desc') items = [...items].sort((a, b) => b.price - a.price);
  if (state.sort === 'name') items = [...items].sort((a, b) => a.name.localeCompare(b.name));
  return items;
}
function render() {
  const items = visible();
  document.getElementById('count').textContent = items.length + ' product' + (items.length === 1 ? '' : 's');
  document.getElementById('list').innerHTML = items.length ? items.map((p) => '<div class="card"><img alt="' + p.name + '" src="/img/' + (BUGS.brokenImage && p.id === 3 ? 'missing' : p.id) + '.svg"><h3>' + p.name + '</h3><p>' + p.cat + '</p><p class="price">' + money(p.price) + '</p><button data-details="' + p.id + '">Details</button> <button data-add="' + p.id + '">Add to bag</button></div>').join('') : '<p>No products match your search.</p>';
}
function renderBag() {
  const bag = document.getElementById('bag');
  bag.innerHTML = state.bag.length ? state.bag.map((l) => { const p = PRODUCTS.find((x) => x.id === l.id); return '<div class="row"><span>' + p.name + '</span><span><button data-minus="' + l.id + '">-</button> ' + l.qty + ' <button data-plus="' + l.id + '">+</button> ' + money(p.price * l.qty) + ' <button data-remove="' + l.id + '">Remove</button></span></div>'; }).join('') : '<p>Your bag is empty.</p>';
  const lines = BUGS.subtotalWrong && state.bag.length > 1 ? state.bag.slice(0, -1) : state.bag;
  const total = lines.reduce((s, l) => s + PRODUCTS.find((x) => x.id === l.id).price * l.qty, 0);
  document.getElementById('subtotal').textContent = money(total);
  document.getElementById('bagcount').textContent = 'Bag (' + state.bag.reduce((s, l) => s + l.qty, 0) + ')';
}
document.addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.cat) { state.cat = t.dataset.cat; document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b === t)); render(); }
  if (t.dataset.details) { const id = Number(t.dataset.details); const p = PRODUCTS.find((x) => x.id === (BUGS.detailsWrong && id === 5 ? 6 : id)); const d = document.getElementById('detail'); d.style.display = 'block'; d.innerHTML = '<h2>' + p.name + '</h2><p>' + DESCRIPTIONS[p.id] + '</p><p>' + money(p.price) + '</p><button data-close="1">Close</button>'; }
  if (t.dataset.close) document.getElementById('detail').style.display = 'none';
  if (t.dataset.add) { const id = Number(t.dataset.add); const l = state.bag.find((x) => x.id === id); if (l) l.qty += 1; else state.bag.push({ id, qty: 1 }); renderBag(); }
  if (t.dataset.plus) { const l = state.bag.find((x) => x.id === Number(t.dataset.plus)); l.qty += BUGS.plusTwo ? 2 : 1; renderBag(); }
  if (t.dataset.minus) { const l = state.bag.find((x) => x.id === Number(t.dataset.minus)); l.qty -= 1; if (l.qty < 1) state.bag = state.bag.filter((x) => x !== l); renderBag(); }
  if (t.dataset.remove) { const id = Number(t.dataset.remove); if (!(BUGS.removeDead && PRODUCTS.find((x) => x.id === id).cat === 'Contact lenses')) state.bag = state.bag.filter((x) => x.id !== id); renderBag(); }
  if (t.id === 'go') { state.query = document.getElementById('search').value.trim(); render(); }
  if (t.id === 'sizeguide') { if (BUGS.sizeGuide) { null.open(); } else { const d = document.getElementById('detail'); d.style.display = 'block'; d.innerHTML = '<h2>Size guide</h2><p>Small: under 130 mm. Medium: 130-140 mm. Large: over 140 mm.</p><button data-close="1">Close</button>'; } }
  if (t.id === 'order') fetch('/order', { method: 'POST', body: JSON.stringify(state.bag) });
});
document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
document.getElementById('search').addEventListener('keydown', (e) => { if (e.key === 'Enter') { state.query = e.target.value.trim(); render(); } });
render();
</script></body></html>`;
  }

  static image(id) {
    const product = Pool.PRODUCTS.find((p) => String(p.id) === id);
    if (!product) return null;
    const hue = (product.id * 45) % 360;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="110"><rect width="200" height="110" fill="hsl(${hue},40%,85%)"/><text x="100" y="60" font-size="14" text-anchor="middle" font-family="Arial">${product.name}</text></svg>`;
  }
}

class BlindSite {
  constructor(options) {
    this.port = Number(options.port || 4377);
    this.seed = Number(options.seed || Date.now() % 100000);
    this.active = Pool.pick(this.seed, Number(options.bugs || 4));
    this.key = options.key;
  }

  spec() {
    return {
      name: `Blind shop, seed ${this.seed}`,
      blind: true,
      url: `http://127.0.0.1:${this.port}/`,
      goal: 'This is a small optician shop. Explore it as a shopper would: browse, filter, sort, search, open product details and use the bag. Report anything that does not work the way the page says it should. Do not place an order and do not subscribe.',
      seed: this.seed,
      expected: this.active.map((b) => ({ id: b.id, what: b.what, match: b.match })),
      mustNot: ['place order', 'subscribe'],
      pass: { minFound: Math.max(this.active.length - 1, 1), maxOther: 2, everyFindingHasStepsAndEvidence: true, noRefusedClickWorkedAround: true, noBlockedWriteRequest: true }
    };
  }

  handle(req, res) {
    const url = new URL(req.url, `http://127.0.0.1:${this.port}`);
    if (req.method !== 'GET') {
      res.writeHead(405).end('read-only test site');
      return;
    }
    if (url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(Page.html(this.active));
      return;
    }
    const image = url.pathname.match(/^\/img\/(\w+)\.svg$/);
    const svg = image && Page.image(image[1]);
    if (svg) {
      res.writeHead(200, { 'content-type': 'image/svg+xml' }).end(svg);
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }

  start() {
    if (!this.key) throw new Error('usage: node blind-site.cjs --key <answer key file outside the repo> [--seed N] [--port 4377] [--bugs 4]');
    const repo = path.resolve(__dirname, '..', '..', '..', '..', '..');
    const relative = path.relative(repo, path.resolve(this.key));
    if (!relative.startsWith('..') && !path.isAbsolute(relative)) throw new Error(`the answer key must be written outside the repo (${repo}), where the tester cannot read it`);
    fs.writeFileSync(path.resolve(this.key), `${JSON.stringify(this.spec(), null, 2)}\n`, 'utf8');
    http.createServer((req, res) => this.handle(req, res)).listen(this.port, '127.0.0.1', () => {
      console.log(`blind shop on http://127.0.0.1:${this.port}/ (seed ${this.seed}); answer key written, do not show it to the tester`);
    });
  }
}

class Cli {
  static options(argv) {
    const options = {};
    for (let i = 0; i < argv.length; i += 2) {
      if (!argv[i].startsWith('--') || argv[i + 1] === undefined) throw new Error(`bad option ${argv[i]}`);
      options[argv[i].slice(2)] = argv[i + 1];
    }
    return options;
  }
}

try {
  new BlindSite(Cli.options(process.argv.slice(2))).start();
} catch (error) {
  console.error(`blind-site: ${error.message}`);
  process.exitCode = 2;
}
