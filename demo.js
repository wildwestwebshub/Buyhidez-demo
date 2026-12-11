// DEMO STORE helpers. This copy of the shop is for showing prospective clients the shop and admin.
// It never takes real payments, never sends email or texts, never buys real shipping labels,
// and resets itself to sample data every night (cron in wrangler.jsonc) and on "Reset demo".
// All customers, orders, messages and gift cards made here are made up.

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated TEXT)",
  "CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created TEXT NOT NULL, status TEXT NOT NULL, email TEXT, pay_ref TEXT, data TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS orders_created ON orders(created)",
  "CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, created TEXT NOT NULL, data TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS giftcards (code TEXT PRIMARY KEY, balance REAL NOT NULL, original REAL NOT NULL, order_id TEXT, created TEXT, data TEXT)",
  "CREATE TABLE IF NOT EXISTS customers (email TEXT PRIMARY KEY, name TEXT, phone TEXT, marketing INTEGER, data TEXT)",
  "CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL)"
];

// Only keep what is safe for a demo. Live keys are dropped even if someone adds them by mistake.
export function demoEnv(env) {
  return {
    DB: env.DB, PHOTOS: env.PHOTOS, ASSETS: env.ASSETS, DEMO: "1",
    ADMIN_PASSWORD: env.ADMIN_PASSWORD || "",
    STRIPE_SECRET_KEY: /^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY || "") ? env.STRIPE_SECRET_KEY : "",
    SHIPPO_API_KEY: /^shippo_test_/.test(env.SHIPPO_API_KEY || "") ? env.SHIPPO_API_KEY : ""
  };
}

/* ---------- sample data ---------- */
const FIRST = ["Megan", "Tyler", "Brooke", "Cody", "Savannah", "Jake", "Hannah", "Luke", "Kaitlyn", "Wyatt", "Amber", "Travis", "Jessica", "Colt", "Rachel", "Dustin", "Lacey", "Brent", "Shelby", "Garrett", "Morgan", "Tanner", "Whitney", "Clay", "Kelsey", "Ryder", "Paige", "Brady", "Courtney", "Hunter"];
const LAST = ["Carter", "Whitfield", "Hollis", "Brennan", "Dawson", "McAllister", "Prescott", "Langley", "Sutton", "Rowland", "Kincaid", "Barlow"]; // made-up customers
const PLACES = [["Stephenville", "TX", "76401"], ["Ocala", "FL", "34470"], ["Lexington", "KY", "40511"], ["Guthrie", "OK", "73044"], ["Billings", "MT", "59101"], ["Scottsdale", "AZ", "85251"], ["Weatherford", "TX", "76086"], ["Aiken", "SC", "29801"], ["Pendleton", "OR", "97801"], ["Cheyenne", "WY", "82001"], ["Murfreesboro", "TN", "37130"], ["Wellington", "FL", "33414"], ["Abilene", "KS", "67410"], ["Calgary", "AB", "T2P 1J9", "CA"]];
const STREETS = ["Sample Ranch Rd", "Demo Arena Ln", "Example Barn Dr", "Test Trail", "Placeholder Pike", "Mockingbird Stable Rd"];
const QUESTIONS = [
  "My mare is right at 15.1h. Should I go with the small or medium mask?",
  "Do you have the seamless socks in purple in a large? Need them before a show in 3 weeks.",
  "Can I get a custom suit with my ranch logo on the hip? What does that cost?",
  "How long do the ice socks stay cold once they're frozen?",
  "Do you sell wholesale to tack shops? We're in Oklahoma."
];
const DEMO_TRACK = n => "DEMO" + String(9400100000 + n * 7919).padStart(12, "0");

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const dayStr = d => new Date(Date.now() - 6 * 3600e3 - d * 86400e3).toISOString().slice(0, 10);
const r2 = n => Math.round(Number(n) * 100) / 100;
const optName = o => Array.isArray(o) ? o[0] : o;
const optAdj = o => Array.isArray(o) ? Number(o[1]) || 0 : 0;

function sampleData(D) {
  const R = rng(20151215), pick = a => a[Math.floor(R() * a.length)];
  const products = (D.products || []).filter(p => !p.hidden && !p.oneOff && !p.gift && p.price > 0);
  const weighted = products.flatMap(p => Array((/mask/i.test(p.name) ? 4 : /sock/i.test(p.name) ? 3 : 1)).fill(p));
  const riderCodes = (D.discounts || []).filter(d => d.active && d.rider);
  const otherCodes = (D.discounts || []).filter(d => d.active && !d.rider && d.type !== "ship");
  const customers = FIRST.map((f, i) => {
    const pl = PLACES[i % PLACES.length], last = LAST[i % LAST.length];
    return { name: `${f} ${last}`, email: `${f}.${last}${i}@example.com`.toLowerCase(), phone: `555-01${String(i).padStart(2, "0")}`,
      street1: `${100 + Math.floor(R() * 8800)} ${pick(STREETS)}`, city: pl[0], state: pl[1], zip: pl[2], country: pl[3] || "US", marketing: R() < 0.6 };
  });
  const orders = []; let n = 2000;
  const N = 46;
  for (let k = 0; k < N; k++) {
    const age = Math.floor((N - k) * 1.7 + R() * 2) - 2, ageD = Math.max(0, age);
    const c = customers[Math.floor(R() * customers.length)];
    const lines = [], count = R() < 0.25 ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const p = pick(weighted), sz = (p.sizes || []).length ? pick(p.sizes) : null;
      const unit = r2(p.price + (sz ? optAdj(sz) : 0));
      lines.push({ pid: p.id, product: p.name, size: sz ? optName(sz) : "", color: (p.colors || []).length ? optName(pick(p.colors.slice(1))) || "" : "",
        extra: p.extra ? pick(p.extra.values) : "", details: [], notes: R() < 0.1 ? "Sample note: needed before our next show" : "", qty: R() < 0.15 ? 2 : 1, unit, base: unit, gift: false });
    }
    const sub = r2(lines.reduce((a, i) => a + i.unit * i.qty, 0));
    const lbs = lines.reduce((a, i) => a + ((products.find(p => p.id === i.pid) || {}).lbs || 2) * i.qty, 0);
    let ship = r2(9.4 + lbs * 1.35 + (c.country !== "US" ? 22 : 0) + 2), discount = null;
    const roll = R();
    const fits = d => lines.every(i => { const p = products.find(x => x.id === i.pid) || {}; return (!d.cats || d.cats.includes(p.cat)) && (!d.pids || d.pids.includes(p.id)); }) && sub >= (Number(d.min) || 0);
    const rc = riderCodes.filter(fits), oc = otherCodes.filter(fits);
    if (roll < 0.28 && rc.length) { const d = pick(rc); discount = { code: d.code, amount: r2(sub * d.amount / 100), type: d.type, rider: d.rider, commission: d.commission }; }
    else if (roll < 0.36 && oc.length) { const d = pick(oc); discount = { code: d.code, amount: d.type === "percent" ? r2(sub * d.amount / 100) : Math.min(sub, d.amount), type: d.type }; }
    const inPerson = R() < 0.08;
    if (inPerson) ship = 0;
    const status = k >= N - 4 ? "New" : k >= N - 7 ? "In progress" : k >= N - 13 ? "Shipped" : R() < 0.06 ? "Cancelled" : "Fulfilled";
    const id = "DBH-" + (++n), shipped = status === "Shipped" || status === "Fulfilled";
    const o = { id, date: dayStr(ageD), status, tracking: shipped && !inPerson ? DEMO_TRACK(n) : "", shipping: ship,
      shipService: inPerson ? "Picked up in person" : c.country !== "US" ? "USPS Priority Mail International" : "USPS Priority Mail", rateId: "demo",
      discount, gift: null, total: r2(sub + ship - (discount ? discount.amount : 0)), items: lines,
      paid: inPerson ? "Cash" : R() < 0.72 ? "Card (Stripe)" : "PayPal", payRef: "demo-" + id,
      customer: { name: c.name, email: c.email, phone: c.phone, contact: pick(["Call or text", "Text", "Email"]), marketing: c.marketing,
        address: [c.street1, `${c.city}, ${c.state} ${c.zip}`, c.country !== "US" ? c.country : ""].filter(Boolean).join("\n"),
        ship: { name: c.name, street1: c.street1, street2: "", city: c.city, state: c.state, zip: c.zip, country: c.country } } };
    if (inPerson) { o.source = "In person"; o.paidBy = "Cash"; }
    orders.push(o);
  }
  // a gift card order, plus one partly used
  const g1 = customers[3], g2 = customers[11];
  const gOrder = { id: "DBH-" + (++n), date: dayStr(9), status: "Fulfilled", tracking: "", shipping: 0, shipService: "Gift card, no shipping", rateId: "none", discount: null, gift: null, total: 100,
    items: [{ pid: "p273021188", product: "Gift card", size: "$100.00", color: "", extra: "", details: [], notes: "Merry Christmas! (sample)", qty: 1, unit: 100, base: 100, gift: true }],
    paid: "Card (Stripe)", payRef: "demo-gift", giftCodes: [{ code: "GIFT-DEMO100", amount: 100 }],
    customer: { name: g1.name, email: g1.email, phone: g1.phone, contact: "Email", marketing: true, address: "", ship: {} } };
  orders.push(gOrder);
  const giftcards = [
    { code: "GIFT-DEMO100", balance: 100, original: 100, order_id: gOrder.id, created: gOrder.date, data: { buyer: g1.email } },
    { code: "GIFT-DEMO50", balance: 18.5, original: 50, order_id: "admin", created: dayStr(30), data: { buyer: g2.email } }
  ];
  const messages = QUESTIONS.map((t, i) => { const c = customers[(i * 7 + 2) % customers.length];
    return { id: "m-demo-q" + i, type: "Question", date: dayStr(i * 3), status: i > 2 ? "Done" : "New", name: c.name, email: c.email, phone: c.phone, text: t }; })
    .concat([0, 1, 2].map(i => { const c = customers[(i * 5 + 4) % customers.length]; return { id: "m-demo-s" + i, type: "Sign-up", date: dayStr(i * 6 + 1), status: "New", name: c.name, email: c.email, phone: "", text: "" }; }));
  // sample stock counts for the Stock tab: solid-color masks and socks, a few at 0 so "special order" shows
  const stock = {};
  for (const p of products.filter(p => ["masks", "socks", "ice", "neck"].includes(p.cat) && (p.sizes || []).length && !/custom|print/i.test(p.name)).slice(0, 8)) {
    const colors = (p.colors || []).slice(1, 5).map(optName); if (!colors.length) colors.push("");
    stock[p.id] = {};
    for (const sz of p.sizes.slice(0, 5)) for (const col of colors) { const v = Math.floor(R() * 10) - 1; stock[p.id][optName(sz) + "|" + col] = Math.max(0, v); }
  }
  return { orders, customers, giftcards, messages, stock, counter: n };
}

export async function resetDemo(env, D) {
  for (const s of SCHEMA) await env.DB.prepare(s).run();
  const { orders, customers, giftcards, messages, stock, counter } = sampleData(D);
  const st = ["kv", "orders", "messages", "giftcards", "customers", "counters"].map(t => env.DB.prepare("DELETE FROM " + t));
  st.push(env.DB.prepare("INSERT INTO counters (k,n) VALUES ('order', ?)").bind(counter));
  for (const o of orders) st.push(env.DB.prepare("INSERT INTO orders (id,created,status,email,pay_ref,data) VALUES (?,?,?,?,?,?)").bind(o.id, o.date, o.status, o.customer.email, o.payRef, JSON.stringify(o)));
  for (const c of customers) st.push(env.DB.prepare("INSERT INTO customers (email,name,phone,marketing,data) VALUES (?,?,?,?,?)").bind(c.email, c.name, c.phone, c.marketing ? 1 : 0, "{}"));
  for (const g of giftcards) st.push(env.DB.prepare("INSERT INTO giftcards (code,balance,original,order_id,created,data) VALUES (?,?,?,?,?,?)").bind(g.code, g.balance, g.original, g.order_id, g.created, JSON.stringify(g.data)));
  for (const m of messages) st.push(env.DB.prepare("INSERT INTO messages (id,created,data) VALUES (?,?,?)").bind(m.id, m.date, JSON.stringify(m)));
  st.push(env.DB.prepare("INSERT INTO kv (k,v,updated) VALUES ('stock', ?, ?)").bind(JSON.stringify(stock), new Date().toISOString()));
  st.push(env.DB.prepare("INSERT INTO kv (k,v,updated) VALUES ('demo:reset', ?, ?)").bind(JSON.stringify(new Date().toISOString()), new Date().toISOString()));
  await env.DB.batch(st);
  return { orders: orders.length, customers: customers.length };
}

let ready = false;
export async function ensureDemo(env, D) {
  if (ready) return;
  try { const r = await env.DB.prepare("SELECT n FROM counters WHERE k='order'").first(); if (r) { ready = true; return; } } catch (e) {}
  await resetDemo(env, D); ready = true;
}

/* ---------- pretend shipping labels (no Shippo account needed) ---------- */
export function demoLabelRates(lbs, intl) {
  const w = Math.max(0.1, Number(lbs) || 1);
  if (intl) return [{ id: "demo-pmi", service: "USPS Priority Mail International", price: r2(38 + w * 4.1), days: "", pick: true }, { id: "demo-pmei", service: "USPS Priority Mail Express International", price: r2(62 + w * 5.3), days: "", pick: false }];
  return [{ id: "demo-ga", service: "USPS Ground Advantage", price: r2(6.9 + w * 0.95), days: "", pick: false },
    { id: "demo-pm", service: "USPS Priority Mail", price: r2(9.4 + w * 1.35), days: "", pick: true },
    { id: "demo-pme", service: "USPS Priority Mail Express", price: r2(31 + w * 2.6), days: "", pick: false }];
}
export function demoLabelPage(url) {
  const id = String(url.searchParams.get("o") || "").replace(/[^\w-]/g, ""), t = String(url.searchParams.get("t") || "").replace(/[^\w]/g, "");
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Sample label ${id}</title>
<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#eee}.l{width:4in;height:6in;background:#fff;border:2px solid #000;padding:.25in;box-sizing:border-box;position:relative;overflow:hidden}
h1{font-size:28px;margin:0 0 6px}.s{position:absolute;top:45%;left:-10%;width:120%;transform:rotate(-30deg);text-align:center;font-size:34px;font-weight:900;color:#c00;opacity:.35}.b{height:70px;background:repeating-linear-gradient(90deg,#000 0 2px,#fff 2px 4px,#000 4px 7px,#fff 7px 9px);margin:16px 0}</style></head>
<body><div class="l"><h1>P</h1><b>USPS PRIORITY MAIL</b><p>FROM: Dream Big Hidez<br>Edgerton, KS</p><p>ORDER ${id}</p><div class="b"></div><p style="text-align:center;letter-spacing:2px">${t}</p><div class="s">SAMPLE LABEL<br>DEMO ONLY<br>NOT VALID POSTAGE</div></div></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "X-Robots-Tag": "noindex" } });
}

/* ---------- "Demo store" banner on every page ---------- */
const BAR = "position:relative;z-index:9999;background:#7a1f1f;color:#fff;font:600 14px/1.35 system-ui,sans-serif;text-align:center;padding:8px 12px";
const shopBar = `<div role="note" style="${BAR}">Demo store: sample orders only, no real payments are taken. Try checkout with any details. <a href="/admin.html" style="color:#fff;text-decoration:underline">See the admin side</a></div>`;
const adminBar = `<div role="note" style="${BAR}">Demo admin: all orders and customers are made up. Click around freely, everything resets every night. <button type="button" onclick="if(confirm('Reset all demo data now?'))fetch('/api/admin/demo-reset',{method:'POST',credentials:'same-origin'}).then(r=>r.json()).then(()=>location.reload())" style="margin-left:6px;font:inherit;background:#fff;color:#7a1f1f;border:0;border-radius:999px;padding:3px 12px;cursor:pointer">Reset demo now</button></div>`;
export function withBanner(res, isAdmin) {
  if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
  return new HTMLRewriter().on("body", { element(e) { e.prepend(isAdmin ? adminBar : shopBar, { html: true }); } }).transform(res);
}
export const ROBOTS = "User-agent: *\nDisallow: /\n";
