// Dream Big Hidez server (Cloudflare Worker in front of the static site in ./site).
// - 301 redirects from old Ecwid links (seo-map.json)
// - /api/*: live shop data, shipping rates (Shippo), checkout (Stripe, PayPal), gift cards, messages
// - /admin.html and /api/admin/*: behind the admin password (secret ADMIN_PASSWORD)
// Secrets (set in Cloudflare, never in this repo): ADMIN_PASSWORD, STRIPE_SECRET_KEY,
// PAYPAL_CLIENT_ID, PAYPAL_SECRET, SHIPPO_API_KEY. Bindings: DB (D1), PHOTOS (R2).
import MAP from "./seo-map.json";
import DEFAULTS from "./defaults.json";
import { demoEnv, ensureDemo, resetDemo, demoLabelRates, demoLabelPage, withBanner, ROBOTS } from "./demo.js";

const CAT = { "150138550": "/category/hidez-masks/", "167964638": "/category/hidez-masks/", "78802012": "/category/hidez-compression-neck/" };
const FROM = { name: "Kate Maloney", company: "Dream Big Hidez", street1: "38185 W 159th St", city: "Edgerton", state: "KS", zip: "66021", country: "US", phone: "9137527600", email: "kate@buyhidez.com" };
const ECWID = "https://d2j6dbq0eux0bg.cloudfront.net/";
const H_NOSTORE = { "cache-control": "no-store" };
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "content-type": "application/json", ...H_NOSTORE } });
const js = s => new Response(s, { headers: { "content-type": "application/javascript; charset=utf-8", ...H_NOSTORE } });
const r2 = n => Math.round(Number(n) * 100) / 100;
const cents = n => Math.round(Number(n) * 100);
const today = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10); // US Central-ish date
const opt = o => Array.isArray(o) ? { name: o[0], adj: Number(o[1]) || 0 } : { name: o, adj: 0 };
const clip = (s, n = 500) => String(s ?? "").slice(0, n);

/* ---------- data ---------- */
async function kvGet(env, k) { const r = await env.DB.prepare("SELECT v FROM kv WHERE k=?").bind(k).first(); return r ? JSON.parse(r.v) : null; }
async function kvPut(env, k, v) { await env.DB.prepare("INSERT INTO kv (k,v,updated) VALUES (?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated=excluded.updated").bind(k, JSON.stringify(v), new Date().toISOString()).run(); }
function merged(s) {
  if (!s) return DEFAULTS;
  return { ...DEFAULTS, ...s, shipping: { ...DEFAULTS.shipping, ...(s.shipping || {}) }, content: { ...DEFAULTS.content, ...(s.content || {}) } };
}
async function settings(env) { return merged(await kvGet(env, "settings")); }
// Stock counts per size and color (Kate, Dec 11): kv "stock" = { pid: { "size|color": n } }. No count = not tracked.
const stockKey = i => String(i.size || "") + "|" + String(i.color || "");
const STOCK_NOTE = /^(Sold out: special order|Only \d+ in stock:)/;
const stockNote = (n, qty) => typeof n !== "number" ? "" : n <= 0 ? "Sold out: special order, allow 2 weeks" : qty > n ? `Only ${n} in stock: ${qty - n} special order, allow 2 weeks` : "";
async function takeStock(env, items) {
  const st = await kvGet(env, "stock"); if (!st) return;
  let changed = false;
  for (const i of items) { const m = st[i.pid], k = stockKey(i); if (m && typeof m[k] === "number") { m[k] = Math.max(0, m[k] - i.qty); changed = true; } }
  if (changed) await kvPut(env, "stock", st);
}
async function nextOrderId(env) {
  const r = await env.DB.prepare("UPDATE counters SET n = n + 1 WHERE k='order' RETURNING n").first();
  return "DBH-" + r.n;
}

/* ---------- admin login ---------- */
const enc = new TextEncoder();
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)))].map(b => b.toString(16).padStart(2, "0")).join("");
}
function cookie(req, name) { const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|; )" + name + "=([^;]+)")); return m ? m[1] : null; }
async function isAdmin(req, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const c = cookie(req, "bh_admin"); if (!c) return false;
  const [exp, sig] = c.split(".");
  return Number(exp) > Date.now() && sig === await hmac(env.ADMIN_PASSWORD, "admin:" + exp);
}
function loginPage(msg = "") {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Shop admin sign in | Dream Big Hidez</title>
<style>body{font-family:system-ui,sans-serif;background:#f4f4f2;display:grid;place-items:center;min-height:100vh;margin:0}form{background:#fff;padding:2rem;border-radius:12px;box-shadow:0 2px 12px #0002;width:min(340px,90vw)}h1{font-size:1.3rem;margin:0 0 1rem}input{width:100%;box-sizing:border-box;font-size:1rem;padding:.7rem;border:1px solid #bbb;border-radius:8px;margin:.4rem 0 1rem}button{width:100%;font-size:1rem;padding:.75rem;border:0;border-radius:999px;background:#111;color:#fff;font-weight:700}p{color:#b00020}</style></head>
<body><form method="post" action="/admin/login"><h1>Dream Big Hidez shop admin (demo)</h1>${msg ? `<p>${msg}</p>` : ""}<label for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="current-password" autofocus><button>Sign in</button></form></body></html>`,
    { status: msg ? 401 : 200, headers: { "content-type": "text/html; charset=utf-8", ...H_NOSTORE } });
}

/* ---------- pricing (server is the source of truth) ---------- */
function findDiscount(list, code, sub, ship, items, products) {
  const d = (list || []).find(x => x.active && String(x.code).replace(/[\s-]+/g, "").toUpperCase() === String(code || "").replace(/[\s-]+/g, "").toUpperCase());
  if (!d) return { error: "That code isn't valid." };
  if (d.ends && d.ends < today()) return { error: "That code has expired." };
  if (Number(d.min) && sub < Number(d.min)) return { error: `That code needs an order of $${Number(d.min).toFixed(2)} or more.` };
  if (items && ((d.cats && d.cats.length) || (d.pids && d.pids.length))) {
    const ok = i => (d.pids || []).includes(i.pid) || (d.cats || []).includes(((products || []).find(x => x.id === i.pid) || {}).cat);
    sub = items.filter(ok).reduce((a, i) => a + i.unit * i.qty, 0);
    if (!sub) return { error: "That code doesn't apply to the items in your cart." };
  }
  const rid = { type: d.type, rider: d.rider || "", commission: d.rider ? Number(d.commission ?? 5) : 0 };
  if (d.type === "ship") return { code: d.code, amount: r2(ship), ...rid };
  const amt = d.type === "percent" ? Math.round(sub * Number(d.amount)) / 100 : Math.min(sub, Number(d.amount));
  return { ...rid, code: d.code, amount: r2(amt) };
}
function priceItems(D, items) {
  if (!Array.isArray(items) || !items.length || items.length > 40) throw new Error("Your cart is empty.");
  return items.map(i => {
    const p = D.products.find(x => x.id === i.pid && !x.hidden);
    if (!p) throw new Error("An item in your cart is no longer available. Please remove it and add it again.");
    const qty = Math.max(1, Math.min(20, parseInt(i.qty) || 1));
    let unit = Number(p.price);
    const pick = (list, name) => { const o = (list || []).map(opt).find(o => o.name === name); if (list && list.length && !o) throw new Error(`Please pick the options for ${p.name} again.`); return o ? o.adj : 0; };
    if (p.sizes) unit += pick(p.sizes, i.size);
    if (p.colors) unit += pick(p.colors, i.color);
    if (p.extra && !(p.extra.values || []).includes(i.extra)) throw new Error(`Please pick the options for ${p.name} again.`);
    return { pid: p.id, product: p.name, size: clip(i.size, 120), color: clip(i.color, 120), extra: clip(i.extra, 120),
      details: (Array.isArray(i.details) ? i.details : []).slice(0, 12).map(x => clip(x, 400)), notes: clip(i.notes, 1000),
      qty, unit: r2(unit), base: Number(p.price), lbs: Number(p.lbs) || (D.shipping.lbs || {})[p.cat] || 2, freeShip: !!p.freeShip, gift: !!p.gift };
  });
}

/* ---------- shipping (Shippo) ---------- */
// Kate's markup on live postage (admin Prices > Shipping): percent plus a fixed amount per order. 0 and 0 = charge what Shippo charges.
const markup = (D, amt) => r2(Number(amt) * (1 + Math.max(0, Number(D.shipping.markupPct) || 0) / 100) + Math.max(0, Number(D.shipping.markupAdd) || 0));
function parcel(D, items) {
  const paid = items.filter(i => !i.freeShip && !i.gift);
  const lb = paid.reduce((a, i) => a + i.qty * i.lbs, 0);
  const box = D.shipping.box || { length: 14, width: 12, height: 6 }; // PLACEHOLDER box until Kate sends her sizes
  return paid.length ? { weight: Math.max(1, Math.ceil(lb)), box } : null;
}
async function shippoRates(env, D, items, to) {
  const pc = parcel(D, items);
  if (!pc) return [{ id: "free", service: items.every(i => i.gift) ? "No shipping needed" : "Free shipping", days: "", price: 0 }];
  if (!env.SHIPPO_API_KEY) return fallbackRates(D, items, to, pc);
  const intl = to.country !== "US";
  const res = await fetch("https://api.goshippo.com/shipments/", {
    method: "POST", headers: { Authorization: "ShippoToken " + env.SHIPPO_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ address_from: FROM, address_to: { name: to.name || "Customer", street1: to.street1 || "", city: to.city || "", state: to.state || "", zip: to.zip, country: to.country },
      parcels: [{ length: String(pc.box.length), width: String(pc.box.width), height: String(pc.box.height), distance_unit: "in", weight: String(pc.weight), mass_unit: "lb" }],
      async: false })
  });
  const sh = await res.json().catch(() => ({}));
  const want = intl ? /priority_mail_international/ : /^usps_priority$/;
  const rates = (sh.rates || []).filter(r => r.provider === "USPS" && want.test(r.servicelevel?.token || "")).map(r => ({
    id: r.object_id, service: intl ? "USPS Priority Mail International" : "USPS Priority Mail",
    days: "",
    price: markup(D, r.amount), lbs: pc.weight }));
  return rates.length ? rates.slice(0, 1) : fallbackRates(D, items, to, pc);
}
// Used only if Shippo is not connected or returns nothing: Kate's flat shipping settings.
function fallbackRates(D, items, to, pc) {
  const qty = items.filter(i => !i.freeShip && !i.gift).reduce((a, i) => a + i.qty, 0), sh = D.shipping;
  const us = (Number(sh.flat) || 15) + Math.max(0, qty - (Number(sh.covers) || 3)) * (Number(sh.extra) || 5);
  const intl = to.country !== "US";
  return [{ id: intl ? "flat-intl" : "flat", service: intl ? "USPS Priority Mail International" : "USPS Priority Mail", days: "",
    price: r2((intl ? Math.max(45, us * 3) : us) + Math.max(0, Number(sh.markupAdd) || 0)), lbs: pc.weight, flat: true }];
}
async function rateById(env, D, items, to, id) {
  if (id === "free" || id === "flat" || id === "flat-intl") { const r = (await shippoRates({ ...env, SHIPPO_API_KEY: id.startsWith("flat") ? "" : env.SHIPPO_API_KEY }, D, items, to)).find(x => x.id === id); if (r) return r; }
  if (!env.SHIPPO_API_KEY) throw new Error("Please pick a shipping option again.");
  const r = await (await fetch("https://api.goshippo.com/rates/" + encodeURIComponent(id), { headers: { Authorization: "ShippoToken " + env.SHIPPO_API_KEY } })).json().catch(() => ({}));
  if (!r.amount || r.provider !== "USPS" || !/priority/.test(r.servicelevel?.token || "") || /express/.test(r.servicelevel?.token || "")) throw new Error("Please pick a shipping option again.");
  return { id, service: /international/.test(r.servicelevel.token) ? "USPS Priority Mail International" : "USPS Priority Mail", price: markup(D, r.amount), cost: r2(r.amount) };
}

/* ---------- shipping labels (admin, Shippo) ---------- */
async function shippo(env, path, body) {
  const r = await fetch("https://api.goshippo.com/" + path, { method: body ? "POST" : "GET", headers: { Authorization: "ShippoToken " + env.SHIPPO_API_KEY, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Shippo: " + (j.detail || JSON.stringify(j).slice(0, 300)));
  return j;
}
async function saveOrder(env, o) {
  await env.DB.prepare("UPDATE orders SET status=?, data=? WHERE id=?").bind(o.status, JSON.stringify(o), o.id).run();
}
const shippoMsgs = x => (x.messages || []).map(m => m.text).filter(Boolean).join(" ");
// USPS flat rate packaging Kate can pick for a label (admin only; checkout never uses these)
const LABEL_TEMPLATES = ["USPS_FlatRateEnvelope", "USPS_FlatRatePaddedEnvelope", "USPS_FlatRateLegalEnvelope", "USPS_SmallFlatRateBox", "USPS_MediumFlatRateBox1", "USPS_MediumFlatRateBox2", "USPS_LargeFlatRateBox"];
async function labelApi(env, action, body) {
  const row = await env.DB.prepare("SELECT data FROM orders WHERE id=?").bind(String(body.id || "")).first();
  if (!row) throw new Error("Order not found.");
  const o = JSON.parse(row.data);
  if (!env.SHIPPO_API_KEY) { // DEMO: pretend labels, nothing is bought
    if (action === "rates") { if (!(Number(body.lbs) > 0)) throw new Error("Enter the package weight."); return { rates: demoLabelRates(body.lbs, String((body.to || {}).country || "US").toUpperCase() !== "US"), paid: o.shipping || 0 }; }
    if (action === "buy") {
      if (o.label && !o.label.voided && !body.again) throw new Error("This order already has a label. Reprint it, or void it first.");
      const r = demoLabelRates(body.lbs || 2, false).concat(demoLabelRates(body.lbs || 2, true)).find(x => x.id === body.rate) || { service: "USPS Priority Mail", price: 0 };
      const tracking = "DEMO" + String(Date.now()).slice(-12);
      o.label = { url: "/demo-label?o=" + encodeURIComponent(o.id) + "&t=" + tracking, tracking, trackUrl: "", txn: "demo", cost: r.price, service: r.service + " (sample, not real postage)", at: new Date().toISOString() };
      o.tracking = tracking; if (o.status === "New" || o.status === "In progress") o.status = "Shipped";
      await saveOrder(env, o); return { order: o };
    }
    if (action === "void") {
      if (!o.label || o.label.voided) throw new Error("There's no label to void.");
      o.label.voided = "SUCCESS"; if (o.tracking === o.label.tracking) o.tracking = ""; if (o.status === "Shipped") o.status = "In progress";
      await saveOrder(env, o); return { order: o };
    }
  }
  if (action === "rates") {
    const t = body.to || {};
    const to = { name: clip(t.name, 100), street1: clip(t.street1, 200), street2: clip(t.street2, 200), city: clip(t.city, 100), state: clip(t.state, 60), zip: clip(t.zip, 20), country: clip(t.country || "US", 2).toUpperCase(), phone: clip(String(t.phone || "").replace(/[^\d+]/g, ""), 20), email: clip(o.customer?.email, 200) };
    if (!to.name || !to.street1 || !to.city || !to.zip) throw new Error("Fill in the name, street, city and ZIP.");
    if (!(Number(body.lbs) > 0)) throw new Error("Enter the package weight.");
    const lbs = Math.max(0.1, Number(body.lbs)), bx = body.box || {};
    const intl = to.country !== "US";
    const shipment = { address_from: FROM, address_to: to, async: false,
      parcels: [LABEL_TEMPLATES.includes(body.template) ? { template: body.template, distance_unit: "in", weight: String(lbs), mass_unit: "lb" }
        : { length: String(Number(bx.l) || 14), width: String(Number(bx.w) || 12), height: String(Number(bx.h) || 6), distance_unit: "in", weight: String(lbs), mass_unit: "lb" }] };
    if (intl) {
      const D = await settings(env);
      const goods = (o.items || []).filter(i => !i.gift);
      const each = goods.map(i => { const p = D.products.find(x => x.id === i.pid) || {}; return Number(p.lbs) || (D.shipping.lbs || {})[p.cat] || 1; });
      const sum = each.reduce((a, w, k) => a + w * goods[k].qty, 0) || 1, f = Math.min(1, lbs / sum);
      shipment.customs_declaration = { contents_type: "MERCHANDISE", non_delivery_option: "RETURN", certify: true, certify_signer: "Kate Maloney", incoterm: "DDU",
        items: goods.map((i, k) => ({ description: clip(/hidez/i.test(i.product) ? "Horse compression wear (" + i.product + ")" : i.product, 50), quantity: i.qty, net_weight: String(r2(Math.max(0.1, each[k] * i.qty * f))), mass_unit: "lb", value_amount: String(r2(i.unit * i.qty)), value_currency: "USD", origin_country: /hidez/i.test(i.product) ? "AU" : "US" })) };
    }
    const sh = await shippo(env, "shipments/", shipment);
    const isPri = intl ? /priority_mail_international/ : /^usps_priority$/;
    const rates = (sh.rates || []).filter(r => r.provider === "USPS").map(r => ({ id: r.object_id, service: "USPS " + (r.servicelevel?.name || r.servicelevel?.token || ""), price: r2(r.amount), days: r.estimated_days || "", pick: isPri.test(r.servicelevel?.token || "") }))
      .sort((a, b) => a.price - b.price);
    if (!rates.length) throw new Error("USPS didn't return any rates. " + (shippoMsgs(sh) || "Check the address, weight and box size."));
    return { rates, paid: o.shipping || 0 };
  }
  if (action === "buy") {
    if (o.label && !o.label.voided && !body.again) throw new Error("This order already has a label. Reprint it, or void it first.");
    const tx = await shippo(env, "transactions/", { rate: clip(body.rate, 64), label_file_type: body.format === "letter" ? "PDF" : "PDF_4x6", async: false });
    if (tx.status !== "SUCCESS" || !tx.label_url) throw new Error("The label wasn't created. " + shippoMsgs(tx));
    const rate = await shippo(env, "rates/" + encodeURIComponent(body.rate)).catch(() => ({}));
    o.label = { url: tx.label_url, tracking: tx.tracking_number, trackUrl: tx.tracking_url_provider || "", txn: tx.object_id, cost: r2(rate.amount || 0), service: "USPS " + (rate.servicelevel?.name || "label"), at: new Date().toISOString() };
    o.tracking = tx.tracking_number || o.tracking;
    if (o.status === "New" || o.status === "In progress") o.status = "Shipped";
    await saveOrder(env, o);
    return { order: o };
  }
  if (action === "void") {
    if (!o.label || o.label.voided) throw new Error("There's no label to void.");
    const rf = await shippo(env, "refunds/", { transaction: o.label.txn, async: false });
    o.label.voided = rf.status || "QUEUED";
    if (o.tracking === o.label.tracking) o.tracking = "";
    if (o.status === "Shipped") o.status = "In progress";
    await saveOrder(env, o);
    return { order: o };
  }
  throw new Error("Unknown label action.");
}

/* ---------- checkout ---------- */
async function buildOrder(env, body) {
  const D = await settings(env);
  const items = priceItems(D, body.items);
  const st = (await kvGet(env, "stock")) || {};
  for (const i of items) { i.details = i.details.filter(d => !STOCK_NOTE.test(d)); const n = stockNote((st[i.pid] || {})[stockKey(i)], i.qty); if (n && !i.gift) i.details.push(n); }
  const c = body.customer || {};
  const to = { name: clip(c.name, 100), street1: clip(c.street1, 200), street2: clip(c.street2, 200), city: clip(c.city, 100), state: clip(c.state, 60), zip: clip(c.zip, 20), country: clip(c.country || "US", 2).toUpperCase() };
  if (!to.name || !/.+@.+\..+/.test(c.email || "") || String(c.phone || "").replace(/\D/g, "").length < 10) throw new Error("Add your name, a valid email and a phone number with area code.");
  const needsShip = items.some(i => !i.gift);
  if (needsShip && (!to.street1 || !to.city || !to.zip)) throw new Error("Add your full shipping address.");
  const sub = r2(items.reduce((a, i) => a + i.unit * i.qty, 0));
  const rate = needsShip ? await rateById(env, D, items, to, body.rateId) : { id: "none", service: "Gift card, no shipping", price: 0 };
  let ship = rate.price, discount = null;
  if (body.promo) { const d = findDiscount(D.discounts, body.promo, sub, ship, items, D.products); if (d.error) throw new Error(d.error); discount = d; }
  let due = r2(sub + ship - (discount ? discount.amount : 0));
  let gift = null;
  if (body.gift) {
    const code = String(body.gift).trim().toUpperCase();
    const g = await env.DB.prepare("SELECT code, balance FROM giftcards WHERE code=?").bind(code).first();
    if (!g || g.balance <= 0) throw new Error("That gift card code isn't valid or has no balance left.");
    if (items.some(i => i.gift)) throw new Error("Gift cards can't be used to buy gift cards.");
    gift = { code, amount: r2(Math.min(g.balance, due)) }; due = r2(due - gift.amount);
  }
  const addr = [to.street1, to.street2, `${to.city}${to.state ? ", " + to.state : ""} ${to.zip}`.trim(), to.country !== "US" ? to.country : ""].filter(Boolean).join("\n");
  return { D, due, order: {
    date: today(), status: "New", tracking: "", shipping: ship, shipService: rate.service, rateId: rate.id,
    discount: discount ? { code: discount.code, amount: discount.amount, type: discount.type, rider: discount.rider, commission: discount.commission } : null,
    gift, total: due,
    customer: { name: to.name, email: clip(c.email, 200), phone: clip(c.phone, 40), contact: clip(c.contact || "Call or text", 20), address: addr, ship: to, marketing: !!c.marketing },
    items: items.map(({ lbs, freeShip, ...i }) => i) } };
}
async function savePending(env, id, order, ref) { await kvPut(env, "pending:" + id, { order: { id, ...order }, ref, at: Date.now() }); }
async function finalize(env, id, payRef, paidBy) {
  const p = await kvGet(env, "pending:" + id);
  if (!p) { const o = await env.DB.prepare("SELECT data FROM orders WHERE id=?").bind(id).first(); return o ? JSON.parse(o.data) : null; }
  const o = { ...p.order, paid: paidBy, payRef };
  // gift cards bought in this order
  const D = await settings(env); const codes = [];
  for (const i of o.items) if (i.gift) for (let n = 0; n < i.qty; n++) {
    const code = "GIFT-" + [...crypto.getRandomValues(new Uint8Array(6))].map(b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
    await env.DB.prepare("INSERT INTO giftcards (code,balance,original,order_id,created,data) VALUES (?,?,?,?,?,?)").bind(code, i.unit, i.unit, id, today(), JSON.stringify({ buyer: o.customer.email })).run();
    codes.push({ code, amount: i.unit });
  }
  if (codes.length) o.giftCodes = codes;
  try { await takeStock(env, o.items); } catch (e) {}
  if (o.gift) await env.DB.prepare("UPDATE giftcards SET balance = MAX(0, balance - ?) WHERE code=?").bind(o.gift.amount, o.gift.code).run();
  await env.DB.prepare("INSERT OR REPLACE INTO orders (id,created,status,email,pay_ref,data) VALUES (?,?,?,?,?,?)").bind(id, o.date, o.status, o.customer.email.toLowerCase(), payRef, JSON.stringify(o)).run();
  await env.DB.prepare("INSERT INTO customers (email,name,phone,marketing,data) VALUES (?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET name=excluded.name, phone=excluded.phone, marketing=MAX(customers.marketing, excluded.marketing)")
    .bind(o.customer.email.toLowerCase(), o.customer.name, o.customer.phone, o.customer.marketing ? 1 : 0, "{}").run();
  await env.DB.prepare("DELETE FROM kv WHERE k=?").bind("pending:" + id).run();
  try { await notifyOrder(env, id, o, SITE_ORIGIN); } catch (e) {}
  return o;
}

// New-order alerts for Kate. Each part turns on only when its Secret exists.
let SITE_ORIGIN = "";
const ALERT_EMAIL = "kate@buyhidez.com", ALERT_PHONE = "+19137527600";
const escH = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
async function notifyOrder(env, id, o, origin) {
  const money = n => "$" + Number(n || 0).toFixed(2);
  const lines = o.items.map(i => {
    const opts = [i.size, i.color, i.extra, ...(i.details || [])].filter(Boolean);
    return { text: `${i.qty} x ${i.product} ${money(i.unit * i.qty)}` + (opts.length ? "\n   " + opts.join(", ") : "") + (i.notes ? "\n   Notes: " + i.notes : ""),
      html: `<tr><td style="padding:6px 0;vertical-align:top"><b>${i.qty} &times; ${escH(i.product)}</b>${opts.length ? "<br><span style='color:#555'>" + opts.map(escH).join("<br>") + "</span>" : ""}${i.notes ? "<br><i>Notes: " + escH(i.notes) + "</i>" : ""}</td><td style="padding:6px 0;text-align:right;vertical-align:top">${money(i.unit * i.qty)}</td></tr>` };
  });
  const c = o.customer, total = money(o.total), admin = (origin || "https://buyhidez.com") + "/admin.html";
  const extras = [o.discount ? `Discount ${o.discount.code}: -${money(o.discount.amount)}` : "", o.gift ? `Gift card ${o.gift.code}: -${money(o.gift.amount)}` : ""].filter(Boolean);
  const jobs = [];
  if (env.RESEND_API_KEY) {
    const text = `New order ${id}\n\n${lines.map(l => l.text).join("\n")}\n\nShipping: ${o.shipService || ""} ${money(o.shipping)}\n${extras.join("\n")}${extras.length ? "\n" : ""}Total paid: ${total} (${o.paid})\n\nShip to:\n${c.name}\n${c.address}\n${c.email}\n${c.phone} (prefers: ${c.contact})\n\nOpen the admin: ${admin}`;
    const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#222"><h2 style="margin:0 0 4px">New order ${escH(id)}</h2><p style="margin:0 0 14px;color:#555">${escH(o.date)} &middot; paid by ${escH(o.paid)}</p>
<table style="width:100%;border-collapse:collapse;font-size:15px">${lines.map(l => l.html).join("")}
<tr><td style="padding:6px 0;border-top:1px solid #ddd">Shipping (${escH(o.shipService || "")})</td><td style="padding:6px 0;border-top:1px solid #ddd;text-align:right">${money(o.shipping)}</td></tr>
${extras.map(e => `<tr><td colspan="2" style="padding:2px 0;color:#555">${escH(e)}</td></tr>`).join("")}
<tr><td style="padding:8px 0;font-size:18px"><b>Total paid</b></td><td style="padding:8px 0;text-align:right;font-size:18px"><b>${total}</b></td></tr></table>
<h3 style="margin:18px 0 4px">Ship to</h3><p style="margin:0;white-space:pre-line">${escH(c.name)}\n${escH(c.address)}</p>
<p style="margin:8px 0 0">${escH(c.email)}<br>${escH(c.phone)} (prefers: ${escH(c.contact)})</p>
<p style="margin:20px 0"><a href="${escH(admin)}" style="background:#222;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Open the admin</a></p></div>`;
    jobs.push(fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Dream Big Hidez Orders <orders@buyhidez.com>", to: [env.ALERT_EMAIL || ALERT_EMAIL], reply_to: c.email || undefined, subject: `New order ${id}: ${total} from ${c.name}`, text, html }) }));
  }
  const sms = `New Buy Hidez order ${id}: ${total} from ${c.name}. ${o.items.reduce((a, i) => a + i.qty, 0)} item(s). Check your email or the admin.`;
  if (env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_FROM) {
    jobs.push(fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`, { method: "POST",
      headers: { Authorization: "Basic " + btoa(env.TWILIO_ACCOUNT_SID + ":" + env.TWILIO_AUTH_TOKEN), "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: env.ALERT_PHONE || ALERT_PHONE, From: env.TWILIO_FROM, Body: sms }) }));
  } else if (env.RESEND_API_KEY && env.ALERT_SMS_EMAIL) {
    jobs.push(fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Buy Hidez <orders@buyhidez.com>", to: [env.ALERT_SMS_EMAIL], subject: "New order", text: sms }) }));
  }
  const res = await Promise.allSettled(jobs);
  await kvPut(env, "alertlog", { id, at: new Date().toISOString(),
    results: await Promise.all(res.map(async r => r.status === "fulfilled" ? `${r.value.status} ${(await r.value.text()).slice(0, 200)}` : String(r.reason).slice(0, 200))) }).catch(() => {});
}

async function stripe(env, path, params, method = "POST") {
  const body = new URLSearchParams();
  const add = (k, v) => { if (v === undefined || v === null) return; if (typeof v === "object") for (const [kk, vv] of Object.entries(v)) add(`${k}[${kk}]`, vv); else body.append(k, String(v)); };
  for (const [k, v] of Object.entries(params || {})) add(k, v);
  const res = await fetch("https://api.stripe.com/v1/" + path + (method === "GET" && params ? "?" + body : ""), { method, headers: { Authorization: "Bearer " + env.STRIPE_SECRET_KEY, ...(method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) }, body: method === "POST" ? body : undefined });
  const j = await res.json(); if (j.error) throw new Error("Card payment error: " + j.error.message); return j;
}
async function stripeSession(env, origin, id, order, due) {
  const sub = order.items.reduce((a, i) => a + i.unit * i.qty, 0);
  const off = r2(sub + order.shipping - due - (order.discount && order.discount.type === "ship" ? order.discount.amount : 0));
  const p = {
    mode: "payment", customer_email: order.customer.email, client_reference_id: id,
    success_url: `${origin}/?paid=${id}&s={CHECKOUT_SESSION_ID}#shop`, cancel_url: `${origin}/?cancelled=${id}#shop`,
    "metadata[order]": id, "payment_intent_data[metadata][order]": id, "payment_intent_data[description]": `Dream Big Hidez order ${id}`,
  };
  order.items.forEach((i, n) => {
    p[`line_items[${n}][quantity]`] = i.qty;
    p[`line_items[${n}][price_data][currency]`] = "usd";
    p[`line_items[${n}][price_data][unit_amount]`] = cents(i.unit);
    p[`line_items[${n}][price_data][product_data][name]`] = i.product.slice(0, 250);
    const d = [i.size, i.color, i.extra].filter(Boolean).join(", "); if (d) p[`line_items[${n}][price_data][product_data][description]`] = d.slice(0, 500);
  });
  const shipAmt = order.discount && order.discount.type === "ship" ? 0 : order.shipping;
  p["shipping_options[0][shipping_rate_data][type]"] = "fixed_amount";
  p["shipping_options[0][shipping_rate_data][fixed_amount][amount]"] = cents(shipAmt);
  p["shipping_options[0][shipping_rate_data][fixed_amount][currency]"] = "usd";
  p["shipping_options[0][shipping_rate_data][display_name]"] = order.shipService + (shipAmt === 0 && order.shipping ? " (free with code)" : "");
  if (off > 0) {
    const cp = await stripe(env, "coupons", { amount_off: cents(off), currency: "usd", duration: "once", max_redemptions: 1, name: [order.discount && order.discount.type !== "ship" ? "Code " + order.discount.code : "", order.gift ? "Gift card" : ""].filter(Boolean).join(" + ").slice(0, 40) || "Discount" });
    p["discounts[0][coupon]"] = cp.id;
  }
  return stripe(env, "checkout/sessions", p);
}
async function paypalToken(env) {
  const r = await fetch("https://api-m.paypal.com/v1/oauth2/token", { method: "POST", headers: { Authorization: "Basic " + btoa(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_SECRET), "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials" });
  const j = await r.json(); if (!j.access_token) throw new Error("PayPal isn't available right now. Please pay by card."); return j.access_token;
}
async function paypal(env, path, body) {
  const r = await fetch("https://api-m.paypal.com" + path, { method: "POST", headers: { Authorization: "Bearer " + await paypalToken(env), "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
  return r.json();
}
async function checkPendingStripe(env) {
  if (!env.STRIPE_SECRET_KEY) return;
  const rows = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'pending:%' LIMIT 30").all();
  for (const row of rows.results || []) {
    const p = JSON.parse(row.v);
    if (p.ref && p.ref.startsWith("cs_")) {
      try { const s = await stripe(env, "checkout/sessions/" + p.ref, null, "GET"); if (s.payment_status === "paid") await finalize(env, p.order.id, s.payment_intent || p.ref, "Card (Stripe)"); else if (Date.now() - p.at > 3 * 86400e3) await env.DB.prepare("DELETE FROM kv WHERE k=?").bind(row.k).run(); } catch (e) {}
    } else if (Date.now() - p.at > 3 * 86400e3) await env.DB.prepare("DELETE FROM kv WHERE k=?").bind(row.k).run();
  }
}

/* ---------- API ---------- */
async function api(req, env, url) {
  const path = url.pathname, method = req.method;
  const body = method === "POST" || method === "PUT" ? await req.json().catch(() => ({})) : {};
  try {
    if (path === "/api/live.js") {
      const s = await kvGet(env, "settings");
      return js(`window.BH_LIVE=${JSON.stringify({ settings: s, stock: (await kvGet(env, "stock")) || {}, pay: { stripe: true, paypal: "" }, demo: true, shippo: !!env.SHIPPO_API_KEY })};`);
    }
    if (path === "/api/rates" && method === "POST") {
      const D = await settings(env), items = priceItems(D, body.items), c = body.to || {};
      const to = { name: clip(c.name, 100), street1: clip(c.street1, 200), city: clip(c.city, 100), state: clip(c.state, 60), zip: clip(c.zip, 20), country: clip(c.country || "US", 2).toUpperCase() };
      if (!to.zip) return json({ rates: [] });
      return json({ rates: await shippoRates(env, D, items, to) });
    }
    if (path === "/api/discount" && method === "POST") {
      const D = await settings(env), items = priceItems(D, body.items), sub = items.reduce((a, i) => a + i.unit * i.qty, 0);
      const d = findDiscount(D.discounts, body.code, sub, Number(body.ship) || 0, items, D.products);
      return json(d.error ? { error: d.error } : { code: d.code, amount: d.amount, type: d.type, label: d.type === "ship" ? "free shipping" : d.type === "percent" ? `${(D.discounts.find(x => x.code === d.code) || {}).amount}% off` : `$${d.amount.toFixed(2)} off` });
    }
    if (path === "/api/giftcard" && method === "POST") {
      const g = await env.DB.prepare("SELECT balance FROM giftcards WHERE code=?").bind(String(body.code || "").trim().toUpperCase()).first();
      return json(g && g.balance > 0 ? { balance: r2(g.balance) } : { error: "That gift card code isn't valid or has no balance left." });
    }
    if (path === "/api/checkout" && method === "POST") {
      const { order, due } = await buildOrder(env, body);
      if (due > 0 && !env.STRIPE_SECRET_KEY) { // DEMO: no real payment, the order is saved as paid
        const id = await nextOrderId(env); await savePending(env, id, order, "demo");
        const o = await finalize(env, id, "demo-" + id, "Card (demo, no charge)"); return json({ done: true, order: publicOrder(o) });
      }
      if (due > 0 && body.method === "paypal" && (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_SECRET)) throw new Error("PayPal isn't set up yet. Please pay by card.");
      if (due > 0 && body.method !== "paypal" && !env.STRIPE_SECRET_KEY) throw new Error("Card payments aren't set up yet. Please call or text Kate to order.");
      if (due > 0 && body.method !== "paypal" && due < 0.5) throw new Error("Card payments need a total of at least $0.50.");
      const id = await nextOrderId(env);
      if (due <= 0) { await savePending(env, id, order, "giftcard"); const o = await finalize(env, id, "giftcard", "Gift card"); return json({ done: true, order: publicOrder(o) }); }
      if (body.method === "paypal") {
        if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_SECRET) throw new Error("PayPal isn't set up yet. Please pay by card.");
        const sh = order.customer.ship || {}, nm = String(order.customer.name || "").trim().split(/\s+/), cc = /^[A-Z]{2}$/.test(sh.country || "") ? sh.country : "US";
        const st = String(sh.state || "").trim().toUpperCase(), fullUS = cc === "US" && sh.street1 && sh.city && /^[A-Z]{2}$/.test(st) && /^\d{5}(-\d{4})?$/.test(String(sh.zip || "").trim());
        const prefill = { address: fullUS ? { address_line_1: sh.street1, ...(sh.street2 ? { address_line_2: sh.street2 } : {}), admin_area_2: sh.city, admin_area_1: st, postal_code: String(sh.zip).trim(), country_code: "US" } : { country_code: cc },
          ...(/.+@.+\..+/.test(order.customer.email || "") ? { email_address: order.customer.email } : {}), ...(nm[0] ? { name: { given_name: nm[0], surname: nm.slice(1).join(" ") || nm[0] } } : {}) };
        const mk = pre => paypal(env, "/v2/checkout/orders", { intent: "CAPTURE", purchase_units: [{ reference_id: id, custom_id: id, description: `Dream Big Hidez order ${id}`, amount: { currency_code: "USD", value: due.toFixed(2) } }],
          payment_source: { paypal: { ...pre, experience_context: { shipping_preference: "NO_SHIPPING", brand_name: "Dream Big Hidez", user_action: "PAY_NOW", locale: "en-US" } } } });
        let pp = await mk(prefill).catch(() => ({})); if (!pp.id) pp = await mk({ address: { country_code: cc } });
        if (!pp.id) throw new Error("PayPal couldn't start the payment. Please try again or pay by card.");
        await savePending(env, id, order, "pp:" + pp.id);
        return json({ id, paypalId: pp.id });
      }
      if (!env.STRIPE_SECRET_KEY) throw new Error("Card payments aren't set up yet. Please call or text Kate to order.");
      if (due < 0.5) throw new Error("Card payments need a total of at least $0.50.");
      const s = await stripeSession(env, url.origin, id, order, due);
      await savePending(env, id, order, s.id);
      return json({ id, redirect: s.url });
    }
    if (path === "/api/paypal/capture" && method === "POST") {
      const p = await kvGet(env, "pending:" + body.id);
      if (!p || p.ref !== "pp:" + body.paypalId) throw new Error("We couldn't find that order. Please call or text Kate.");
      const cap = await paypal(env, `/v2/checkout/orders/${encodeURIComponent(body.paypalId)}/capture`, {});
      const c = cap.purchase_units?.[0]?.payments?.captures?.[0];
      if (cap.status !== "COMPLETED" || !c || Math.abs(Number(c.amount.value) - p.order.total) > 0.01) throw new Error("PayPal didn't complete the payment. Please try again or pay by card.");
      const o = await finalize(env, body.id, c.id, "PayPal");
      return json({ done: true, order: publicOrder(o) });
    }
    if (path === "/api/confirm" && method === "POST") {
      const p = await kvGet(env, "pending:" + body.id);
      if (p && p.ref === body.session && env.STRIPE_SECRET_KEY) {
        const s = await stripe(env, "checkout/sessions/" + encodeURIComponent(body.session), null, "GET");
        if (s.payment_status !== "paid" || s.metadata?.order !== body.id) return json({ error: "Your payment hasn't gone through yet. If you were charged, call or text Kate." });
        return json({ done: true, order: publicOrder(await finalize(env, body.id, s.payment_intent || s.id, "Card (Stripe)")) });
      }
      // already finalized (e.g. page reloaded): re-check the session with Stripe before showing the order
      if (env.STRIPE_SECRET_KEY && /^cs_/.test(body.session || "")) {
        const s = await stripe(env, "checkout/sessions/" + encodeURIComponent(body.session), null, "GET");
        const row = await env.DB.prepare("SELECT data FROM orders WHERE id=?").bind(body.id).first();
        if (row && s.payment_status === "paid" && s.metadata?.order === body.id) return json({ done: true, order: publicOrder(JSON.parse(row.data)) });
      }
      return json({ error: "We couldn't find that payment. If you were charged, call or text Kate." });
    }
    if (path === "/api/status" && method === "POST") {
      const row = await env.DB.prepare("SELECT data FROM orders WHERE id=? AND email=?").bind(String(body.id || "").trim().toUpperCase(), String(body.email || "").trim().toLowerCase()).first();
      if (!row) return json({ error: "not found" });
      const o = JSON.parse(row.data); return json({ id: o.id, status: o.status, tracking: o.tracking || "" });
    }
    if (path === "/api/message" && method === "POST") {
      const m = { id: "m" + Date.now() + Math.floor(Math.random() * 1e3), type: body.type === "Sign-up" ? "Sign-up" : "Question", date: today(), status: "New",
        name: clip(body.name, 100), email: clip(body.email, 200), phone: clip(body.phone, 40), text: clip(body.text, 3000) };
      if (!/.+@.+\..+/.test(m.email)) throw new Error("Enter a valid email address.");
      await env.DB.prepare("INSERT INTO messages (id,created,data) VALUES (?,?,?)").bind(m.id, m.date, JSON.stringify(m)).run();
      return json({ ok: true });
    }

    /* admin */
    if (path.startsWith("/api/admin/")) {
      if (!(await isAdmin(req, env))) return path.endsWith(".js") ? js("window.BH_ADMIN=null;") : json({ error: "Please sign in again." }, 401);
      if (path === "/api/admin/live.js") {
        await checkPendingStripe(env);
        const o = await env.DB.prepare("SELECT data FROM orders ORDER BY created DESC").all();
        const m = await env.DB.prepare("SELECT data FROM messages ORDER BY created DESC").all();
        const g = await env.DB.prepare("SELECT code,balance,original,order_id,created FROM giftcards ORDER BY created DESC").all();
        const ctr = await env.DB.prepare("SELECT n FROM counters WHERE k='order'").first();
        return js(`window.BH_ADMIN=${JSON.stringify({ counter: ctr ? ctr.n : 0, orders: o.results.map(r => JSON.parse(r.data)), messages: m.results.map(r => JSON.parse(r.data)), giftcards: g.results })};`);
      }
      if (path === "/api/admin/stock" && method === "POST") {
        const st = (await kvGet(env, "stock")) || {};
        for (const [pid, k, v] of (Array.isArray(body.set) ? body.set : []).slice(0, 2000)) {
          if (typeof pid !== "string" || typeof k !== "string") continue;
          st[pid] = st[pid] || {};
          if (v === null || v === "" || !isFinite(Number(v))) delete st[pid][k]; else st[pid][k] = Math.max(0, Math.round(Number(v)));
          if (!Object.keys(st[pid]).length) delete st[pid];
        }
        await kvPut(env, "stock", st); return json({ ok: true, stock: st });
      }
      if (path === "/api/admin/settings" && method === "PUT") { await kvPut(env, "settings", body); return json({ ok: true }); }
      if (path === "/api/admin/orders" && method === "POST") {
        const st = [];
        for (const o of (body.upsert || []).slice(0, 500)) {
          if (!o.id) continue;
          if (!o.id.startsWith("DBH-") && !o.id.startsWith("EC-")) continue;
          st.push(env.DB.prepare("INSERT INTO orders (id,created,status,email,pay_ref,data) VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET status=excluded.status, email=excluded.email, data=excluded.data")
            .bind(o.id, o.date || today(), o.status || "New", String(o.customer?.email || "").toLowerCase(), o.payRef || "manual", JSON.stringify(o)));
        }
        for (const id of (body.del || []).slice(0, 500)) st.push(env.DB.prepare("DELETE FROM orders WHERE id=?").bind(id));
        const top = Math.max(0, ...(body.upsert || []).filter(o => String(o.id).startsWith("DBH-")).map(o => Number(String(o.id).split("-")[1]) || 0));
        if (top) st.push(env.DB.prepare("UPDATE counters SET n = MAX(n, ?) WHERE k='order'").bind(top));
        if (st.length) await env.DB.batch(st);
        return json({ ok: true });
      }
      if (path === "/api/admin/customers" && method === "POST") {
        const st = (body.upsert || []).slice(0, 500).filter(c => /.+@.+/.test(c.email || "")).map(c => env.DB.prepare("INSERT INTO customers (email,name,phone,marketing,data) VALUES (?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET name=COALESCE(NULLIF(excluded.name,''),customers.name), marketing=MAX(customers.marketing, excluded.marketing)")
          .bind(String(c.email).trim().toLowerCase(), clip(c.name, 100), clip(c.phone, 40), c.marketing ? 1 : 0, JSON.stringify({ registered: clip(c.registered, 40), source: "Ecwid" })));
        if (st.length) await env.DB.batch(st);
        return json({ ok: true });
      }
      if (path === "/api/admin/demo-reset" && method === "POST") return json({ ok: true, ...(await resetDemo(env, await settings(env))) });
      if (path === "/api/admin/check") return json({ stripe: env.STRIPE_SECRET_KEY ? "Stripe TEST mode (demo)" : "demo mode: checkout saves orders without charging", paypal: "off in the demo", shippo: env.SHIPPO_API_KEY ? "Shippo TEST key (demo)" : "demo mode: sample rates and sample labels", email: "off in the demo" });
      if (path === "/api/admin/check-live") {
        // tells the admin whether each payment and shipping key works, without showing the keys
        const out = {};
        try { if (!env.STRIPE_SECRET_KEY) out.stripe = "missing"; else { const a = await stripe(env, "account", null, "GET"); out.stripe = `ok: ${a.settings?.dashboard?.display_name || a.business_profile?.name || a.id}, ${/^sk_live_|^rk_live_/.test(env.STRIPE_SECRET_KEY) ? "live" : "TEST or wrong key type"}, charges ${a.charges_enabled ? "enabled" : "NOT enabled"}`; } } catch (e) { out.stripe = "error: " + e.message; }
        try { if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_SECRET) out.paypal = "missing"; else { const r = await fetch("https://api-m.paypal.com/v1/oauth2/token", { method: "POST", headers: { Authorization: "Basic " + btoa(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_SECRET), "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials" }); const j = await r.json().catch(() => ({})); out.paypal = j.access_token ? "ok" : `error: ${j.error || r.status} ${j.error_description || ""} (client id ${env.PAYPAL_CLIENT_ID.length} chars, secret ${env.PAYPAL_SECRET.length} chars)`; } } catch (e) { out.paypal = "error: " + e.message; }
        try { if (!env.SHIPPO_API_KEY) out.shippo = "missing"; else { const r = await fetch("https://api.goshippo.com/carrier_accounts/?results=1", { headers: { Authorization: "ShippoToken " + env.SHIPPO_API_KEY } }); out.shippo = r.ok ? "ok" : "error " + r.status;
          if (r.ok) { const u = await (await fetch("https://api.goshippo.com/carrier_accounts/?carrier=usps&results=25", { headers: { Authorization: "ShippoToken " + env.SHIPPO_API_KEY } })).json().catch(() => ({}));
            out.shippo += "; USPS accounts: " + ((u.results || []).map(a => `${a.is_shippo_account ? "Shippo's USPS account (discounted)" : "your own USPS account " + (a.account_id || "")}${a.active ? "" : " (turned off)"}`).join(", ") || "none"); } } } catch (e) { out.shippo = "error: " + e.message; }
        out.email = env.RESEND_API_KEY ? "key set" : "missing";
        out.admin = "ok";
        return json(out);
      }
      if (path === "/api/admin/test-alert" && method === "POST") {
        // sends the New order email for the latest website order, marked as a test
        const row = await env.DB.prepare("SELECT id, data FROM orders WHERE id LIKE 'DBH-%' ORDER BY created DESC, id DESC LIMIT 1").first();
        if (!row) return json({ error: "No website orders yet." });
        await notifyOrder(env, row.id + " (TEST)", JSON.parse(row.data), SITE_ORIGIN);
        return json({ sent: row.id, log: await kvGet(env, "alertlog") });
      }
      if (path.startsWith("/api/admin/label/") && method === "POST") return json(await labelApi(env, path.slice(17), body));
      if (path === "/api/admin/next-id" && method === "POST") return json({ id: await nextOrderId(env) });
      if (path === "/api/admin/messages" && method === "POST") {
        const st = [];
        for (const m of (body.upsert || []).slice(0, 500)) if (m.id) st.push(env.DB.prepare("INSERT OR REPLACE INTO messages (id,created,data) VALUES (?,?,?)").bind(m.id, m.date || today(), JSON.stringify(m)));
        for (const id of (body.del || []).slice(0, 500)) st.push(env.DB.prepare("DELETE FROM messages WHERE id=?").bind(id));
        if (st.length) await env.DB.batch(st);
        return json({ ok: true });
      }
      if (path === "/api/admin/giftcard" && method === "POST") {
        const code = String(body.code || "").trim().toUpperCase() || "GIFT-" + [...crypto.getRandomValues(new Uint8Array(6))].map(b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
        const amt = r2(body.amount);
        if (!(amt >= 0)) throw new Error("Enter an amount.");
        await env.DB.prepare("INSERT INTO giftcards (code,balance,original,order_id,created,data) VALUES (?,?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET balance=excluded.balance").bind(code, amt, amt, "admin", today(), "{}").run();
        return json({ code, balance: amt });
      }
      if (path === "/api/admin/import-photos" && method === "POST") {
        // copies the photos still hosted by Ecwid into R2, 15 at a time (the admin page calls this until done)
        const D = await settings(env), all = [...new Set(JSON.stringify(D).match(/https:\/\/d2j6dbq0eux0bg\.cloudfront\.net\/[^"]+/g) || [])]
          .concat([...new Set(JSON.stringify(DEFAULTS).match(/\/media\/ecwid\/[^"]+/g) || [])].map(u => ECWID + u.slice(13)));
        const list = [...new Set(all)];
        let done = 0, copied = 0; const failed = [];
        for (const u of list) {
          const key = "ecwid/" + u.slice(ECWID.length);
          if (await env.PHOTOS.head(key)) { done++; continue; }
          if (copied >= 15) continue;
          const r = await fetch(u); copied++;
          if (!r.ok) { failed.push(u); continue; }
          await env.PHOTOS.put(key, r.body, { httpMetadata: { contentType: r.headers.get("content-type") || "image/jpeg" } }); done++;
        }
        return json({ total: list.length, done, failed, more: done + failed.length < list.length });
      }
      if (path === "/api/admin/upload" && method === "PUT") {
        // body: { name, type, data (base64) }
        const name = String(body.name || "photo").toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60);
        const key = Date.now().toString(36) + "-" + name;
        const bin = Uint8Array.from(atob(String(body.data || "")), c => c.charCodeAt(0));
        if (bin.length > 4e6) throw new Error("That photo is too big. Please use one under 4 MB.");
        await env.PHOTOS.put(key, bin, { httpMetadata: { contentType: /^image\/(jpeg|png|webp|gif)$/.test(body.type) ? body.type : "image/jpeg" } });
        return json({ url: "/media/" + key });
      }
      return json({ error: "Not found" }, 404);
    }
    return json({ error: "Not found" }, 404);
  } catch (e) {
    return json({ error: e.message || "Something went wrong. Please try again." }, 400);
  }
}
const publicOrder = o => o && ({ id: o.id, total: o.total, paid: o.paid, giftCodes: o.giftCodes || [], email: o.customer.email });

export default {
  async scheduled(event, env) { env = demoEnv(env); await resetDemo(env, await settings(env)); },
  async fetch(request, env) {
    env = demoEnv(env);
    const url = new URL(request.url);
    if (url.pathname === "/robots.txt") return new Response(ROBOTS, { headers: { "content-type": "text/plain" } });
    if (/^\/(sitemap[^/]*\.xml|merchant-feed\.xml)$/.test(url.pathname)) return new Response("Not found", { status: 404 });
    if (url.pathname === "/demo-label") return demoLabelPage(url);
    SITE_ORIGIN = url.origin;
    // one home address for search engines: https://buyhidez.com (www and http send visitors there)
    if ((url.hostname === "www.buyhidez.com" || (url.protocol === "http:" && url.hostname === "buyhidez.com")) && (request.method === "GET" || request.method === "HEAD"))
      return Response.redirect("https://buyhidez.com" + url.pathname + url.search, 301);
    const m = url.pathname.match(/-(p|c)(\d+)\/?$/);
    if (m) { const to = m[1] === "p" ? MAP.p[m[2]] : CAT[m[2]]; return Response.redirect(url.origin + (to || "/#shop"), 301); }
    if (/^\/(store|shop)\/?$/i.test(url.pathname)) return Response.redirect(url.origin + "/#shop", 301);

    if (url.pathname.startsWith("/api/")) { if (!env.DB) return json({ error: "offline" }, 503); await ensureDemo(env, await settings(env).catch(() => DEFAULTS)); return api(request, env, url); }
    if (url.pathname.startsWith("/media/") && env.PHOTOS) {
      const key = decodeURIComponent(url.pathname.slice(7));
      const obj = await env.PHOTOS.get(key);
      if (!obj) return Response.redirect("https://buyhidez.com/media/" + url.pathname.slice(7), 302); // photos come from the real shop (read only)
      return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType || "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
    }
    if (url.pathname === "/admin/login") {
      if (!env.ADMIN_PASSWORD) return loginPage("The admin password hasn't been set up yet.");
      if (request.method === "POST") {
        const f = await request.formData();
        if (String(f.get("password") || "") !== env.ADMIN_PASSWORD) { await new Promise(r => setTimeout(r, 800)); return loginPage("That password isn't right."); }
        const exp = Date.now() + 30 * 86400e3;
        return new Response(null, { status: 303, headers: { Location: "/admin.html", "Set-Cookie": `bh_admin=${exp}.${await hmac(env.ADMIN_PASSWORD, "admin:" + exp)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 86400}` } });
      }
      return loginPage();
    }
    if (url.pathname === "/admin/logout") return new Response(null, { status: 303, headers: { Location: "/", "Set-Cookie": "bh_admin=; Path=/; Max-Age=0; Secure; HttpOnly" } });
    if (/^\/admin(\.html)?\/?$/.test(url.pathname) && env.ADMIN_PASSWORD && !(await isAdmin(request, env))) return Response.redirect(url.origin + "/admin/login", 302);

    let res = await env.ASSETS.fetch(request);
    res = new Response(res.body, res); res.headers.set("X-Robots-Tag", "noindex, nofollow"); if (/^\/admin/.test(url.pathname)) res.headers.set("Cache-Control", "no-store");
    return withBanner(res, /^\/admin/.test(url.pathname));
  }
};
