// Builds search-friendly pages from site/data.js:
//   site/products/<slug>/index.html, site/category/<slug>/index.html,
//   site/sitemap.xml, site/robots.txt, site/seo-map.js (old Ecwid id -> new page).
// Run after any change to products or categories:  node tools/build-pages.mjs
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SITE = path.join(ROOT, "site");
const BASE = "https://buyhidez.com";
const ctx = { window: {}, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(SITE, "data.js"), "utf8"), ctx);
const BH = ctx.window.BH, D = BH.load();
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slugify = s => String(s).toLowerCase().replace(/[“”"']/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const money = n => "$" + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const abs = u => /^https?:/.test(u) ? u : BASE + "/" + u.replace(/^\//, "");
const C = D.content, P = D.products.filter(p => !p.hidden);
const used = new Set(); const pSlug = {};
for (const p of P) { let s = slugify(p.name), k = s, i = 2; while (used.has(k)) k = s + "-" + i++; used.add(k); pSlug[p.id] = k; }
const cSlug = Object.fromEntries(D.categories.map(c => [c.id, slugify(c.name)]));
const priceInfo = p => { const adj = (p.sizes || []).map(s => BH.opt(s).adj || 0); const lo = p.price + Math.min(0, ...adj), hi = p.price + Math.max(0, ...adj);
  return !p.price && adj.length ? { lo: Math.min(...adj), hi: Math.max(...adj) } : { lo, hi }; };
const priceText = p => { const { lo, hi } = priceInfo(p); return lo === hi ? money(lo) : "From " + money(lo); };
const cut = (t, n = 158) => { t = String(t).replace(/\s+/g, " ").trim(); if (t.length <= n) return t; t = t.slice(0, n - 1); return t.slice(0, t.lastIndexOf(" ")).replace(/[,.;:\s-]+$/, "") + "…"; };
const YEAR_END = (new Date().getFullYear() + 1) + "-12-31";
const RETURNS = { "@type": "MerchantReturnPolicy", applicableCountry: "US", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 14, returnMethod: "https://schema.org/ReturnByMail", returnFees: "https://schema.org/ReturnFeesCustomerResponsibility", restockingFee: { "@type": "QuantitativeValue", value: 15, unitCode: "P1" }, itemCondition: "https://schema.org/NewCondition", url: BASE + "/#policies" };
const SELLER = { "@type": "Organization", name: "Dream Big Hidez", url: BASE + "/" };
const compression = p => ["masks", "socks", "ice", "suits", "neck"].includes(p.cat) || /hidez/i.test(p.name);

const ICONS = `<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/images/icon-192.png"><link rel="apple-touch-icon" href="/images/apple-touch-icon.png"><link rel="manifest" href="/manifest.json"><meta name="theme-color" content="#141414">`;
const head = ({ title, desc, url, image, imageAlt, jsonld, type = "website", price }) => `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${url}">
${ICONS}
<meta property="og:type" content="${type}"><meta property="og:site_name" content="Dream Big Hidez"><meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">${image ? `<meta property="og:image" content="${esc(abs(image))}"><meta property="og:image:alt" content="${esc(imageAlt || title)}">` : ""}
${price ? `<meta property="product:price:amount" content="${price}"><meta property="product:price:currency" content="USD"><meta property="product:availability" content="in stock"><meta property="product:brand" content="Hidez">` : ""}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">${image ? `<meta name="twitter:image" content="${esc(abs(image))}">` : ""}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600&family=Mulish:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/page.css">
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="/"><img src="${esc(D.images.logo)}" alt="Dream Big Hidez" height="52"></a>
<nav class="links"><a href="/#shop">Shop</a><a href="/#sizing">Sizing</a><a href="/#gallery">Gallery</a><a href="/#faq">FAQ</a><a href="/#contact">Contact</a></nav></div></header>
<main class="pg wrap">`;
const foot = () => `</main>
<footer class="pg-foot"><div class="wrap"><p><b>Dream Big Hidez</b>, authorized USA agent for Hidez equine compression wear since 2015.</p>
<p>Call or text <a href="tel:${C.phone.replace(/\D/g, "")}">${esc(C.phone)}</a> · <a href="mailto:${esc(C.email)}">${esc(C.email)}</a></p>
<p>Follow along: <a href="${C.facebook}" rel="noopener">Facebook</a> · <a href="${C.instagram}" rel="noopener">Instagram @dreambighidez</a></p>
<p class="cats">${D.categories.filter(c => P.some(p => p.cat === c.id)).map(c => `<a href="/category/${cSlug[c.id]}/">${esc(c.name)}</a>`).join(" · ")}</p></div></footer>
</body></html>`;
const crumbs = items => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: u })) });
const card = p => `<a class="pc" href="/products/${pSlug[p.id]}/"><img src="${esc(p.photos[0] || "")}" alt="${esc(p.name)}" loading="lazy"><span>${esc(p.name)}</span><b>${priceText(p)}</b></a>`;

fs.rmSync(path.join(SITE, "products"), { recursive: true, force: true });
fs.rmSync(path.join(SITE, "category"), { recursive: true, force: true });
const urls = [[BASE + "/", "1.0", ["images/black-suit-expo.jpg", "images/harness-racing-hood.jpg", "images/blue-suit-neck-hood.jpg", D.charts.suit.image].map(abs), "Dream Big Hidez"]];
for (const p of P) {
  const cat = D.categories.find(c => c.id === p.cat) || { name: "Shop", id: "" };
  const url = `${BASE}/products/${pSlug[p.id]}/`; const { lo, hi } = priceInfo(p);
  const desc = `${priceText(p)} at Dream Big Hidez, authorized USA Hidez agent since 2015. ` + (p.blurb || p.sub || "");
  const sizes = (p.sizes || []).map(s => BH.opt(s)), colors = (p.colors || []).map(c => BH.opt(c).name);
  const product = { "@context": "https://schema.org", "@type": "Product", name: p.name, url, sku: p.id, image: p.photos.slice(0, 6).map(abs),
    description: p.blurb || p.name, brand: { "@type": "Brand", name: /hidez/i.test(p.name) || compression(p) ? "Hidez" : "Dream Big Hidez" }, category: cat.name,
    offers: Object.assign(lo === hi
      ? { "@type": "Offer", price: lo.toFixed(2) }
      : { "@type": "AggregateOffer", lowPrice: lo.toFixed(2), highPrice: hi.toFixed(2), offerCount: sizes.length },
      { url, priceCurrency: "USD", priceValidUntil: YEAR_END, availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition", seller: SELLER },
      /hidez/i.test(p.name) ? { hasMerchantReturnPolicy: RETURNS } : {}) };
  if (colors.length) product.color = colors.filter(c => !/prefer/i.test(c)).join(", ");
  if (sizes.length) product.size = sizes.map(o => o.name).join(", ");
  const html = head({ title: `${p.name} | Dream Big Hidez`, desc: cut(desc), url, image: p.photos[0], imageAlt: p.name, type: "product", price: lo.toFixed(2), jsonld: [product, crumbs([["Home", BASE + "/"], [cat.name, `${BASE}/category/${cSlug[cat.id]}/`], [p.name, url]])] }) + `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/category/${cSlug[cat.id]}/">${esc(cat.name)}</a> › <span>${esc(p.name)}</span></nav>
<article class="pp">
  <div class="pp-gal"><img src="${esc(p.photos[0] || "")}" alt="${esc(p.name)}, ${esc(cat.name)} from Dream Big Hidez" fetchpriority="high">${p.photos.length > 1 ? `<div class="pp-thumbs">${p.photos.slice(1, 8).map((s, i) => `<img src="${esc(s)}" alt="${esc(p.name)}, photo ${i + 2}" loading="lazy">`).join("")}</div>` : ""}</div>
  <div class="pp-info">
    <p class="eyebrow">${esc(cat.name)}</p>
    <h1>${esc(p.name)}</h1>
    ${p.sub ? `<p class="sub">${esc(p.sub)}</p>` : ""}
    <p class="pp-price">${priceText(p)}</p>
    ${p.blurb ? `<p class="pp-blurb">${esc(p.blurb)}</p>` : ""}
    ${sizes.length ? `<h2>${esc(p.sizeLabel || "Sizes")}</h2><ul class="pp-list">${sizes.map(o => `<li>${esc(o.name)}${o.adj ? ` <small>(${o.adj > 0 ? "+" : "−"}${money(Math.abs(o.adj))})</small>` : ""}</li>`).join("")}</ul>` : ""}
    ${colors.length ? `<h2>${esc(p.colorLabel || "Colors")}</h2><ul class="pp-list">${colors.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
    <p><a class="btn" href="/?p=${p.id}#shop">${p.sizes || p.colors ? "Choose your options and order" : "Order now"}</a></p>
    <p>Not sure on size? Call or text Kate at <a href="tel:${C.phone.replace(/\D/g, "")}">${esc(C.phone)}</a> before ordering. <a href="/#sizing">See the sizing charts</a>.</p>
    ${p.chart === "suit" || p.suitFit ? `<h2>How to measure for a suit</h2><p>${esc(D.charts.suit.note)}</p><img class="measure-img" src="/${D.charts.suit.image}" alt="Hidez How To Measure chart: suit height in hands and heart girth for Standard, Mid and Max fit" loading="lazy">` : ""}
    ${compression(p) ? `<p class="small-note">Only use compression wear on a horse with no fever, and talk to your vet.</p>` : ""}
    ${p.gift ? "" : `<h2>Shipping and returns</h2>
    <p>${p.freeShip ? "Ships free to the 48 states." : "Ships by USPS Priority Mail, with the rate figured live at checkout from your ZIP code. We also ship worldwide."} ${/hidez/i.test(p.name) ? "Unworn Hidez items in original packaging can come back within two weeks with approval first (15% restocking fee). " : ""}<a href="/#policies">Read the full shipping, returns and warranty details</a>.</p>`}
  </div>
</article>
<section><h2>More ${esc(cat.name)}</h2><div class="pc-grid">${P.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4).map(card).join("")}</div></section>
` + foot();
  fs.mkdirSync(path.join(SITE, "products", pSlug[p.id]), { recursive: true });
  fs.writeFileSync(path.join(SITE, "products", pSlug[p.id], "index.html"), html);
  urls.push([url, "0.8", p.photos.slice(0, 6).map(abs), p.name]);
}
const STYLED = ["masks", "socks", "ice", "suits", "neck"];
const STYLES = [["solid", "Solid colors"], ["print", "Prints"], ["custom", "Custom designs"]];
const styleOf = p => p.style || (/custom/i.test(p.name) ? "custom" : /print|cheetah|tie-dye|paisley|aztec|kaleidoscope|charlie/i.test(p.name) ? "print" : "solid");
for (const c of D.categories) {
  const list = P.filter(p => p.cat === c.id); if (!list.length) continue;
  const url = `${BASE}/category/${cSlug[c.id]}/`;
  const desc = `Shop ${c.name} from Dream Big Hidez, authorized USA agent for Hidez equine compression wear. Personal sizing help by call or text.`;
  const html = head({ title: `${c.name} | Dream Big Hidez`, desc: cut(desc), url, image: list[0].photos[0], imageAlt: c.name, jsonld: [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: c.name, url, mainEntity: { "@type": "ItemList", itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${BASE}/products/${pSlug[p.id]}/`, name: p.name })) } },
    crumbs([["Home", BASE + "/"], [c.name, url]])] }) + `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <span>${esc(c.name)}</span></nav>
<h1>${esc(c.name)}</h1>
<p class="lede">${list.length} item${list.length > 1 ? "s" : ""}. Not sure on size? Call or text Kate at <a href="tel:${C.phone.replace(/\D/g, "")}">${esc(C.phone)}</a>.</p>
${STYLED.includes(c.id) ? STYLES.map(([id, n]) => { const g = list.filter(p => styleOf(p) === id);
  return `<h2 class="sty">${n}</h2>` + (g.length ? `<div class="pc-grid">${g.map(card).join("")}</div>` : `<p class="lede">${id === "print" ? "Most Hidez items can be made in a print for an added price." : "Add logos, names or text to your own design."} These are special ordered from Hidez in Australia. Call or text Kate at <a href="tel:${C.phone.replace(/\D/g, "")}">${esc(C.phone)}</a> for ${id === "print" ? "the print list" : "design options"} and pricing.</p>`); }).join("\n") : `<div class="pc-grid">${list.map(card).join("")}</div>`}
` + foot();
  fs.mkdirSync(path.join(SITE, "category", cSlug[c.id]), { recursive: true });
  fs.writeFileSync(path.join(SITE, "category", cSlug[c.id], "index.html"), html);
  urls.push([url, "0.7", [], c.name]);
}
const today = new Date().toISOString().slice(0, 10);
const xesc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
fs.writeFileSync(path.join(SITE, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map(([u, pr, imgs]) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod><priority>${pr}</priority>${(imgs || []).map(i => `<image:image><image:loc>${xesc(i)}</image:loc></image:image>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(SITE, "robots.txt"), `User-agent: *\nDisallow: /admin\nDisallow: /admin.html\nDisallow: /api/\nDisallow: /*?p=\nAllow: /api/live.js\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
// old Ecwid ids -> new URLs, used by worker.js for 301 redirects and by the shop page
const map = { p: Object.fromEntries(P.map(p => [p.id.replace(/^p/, ""), `/products/${pSlug[p.id]}/`])), c: {} };
fs.writeFileSync(path.join(ROOT, "seo-map.json"), JSON.stringify(map, null, 1));
fs.writeFileSync(path.join(ROOT, "defaults.json"), JSON.stringify(BH.DEFAULTS));
fs.writeFileSync(path.join(SITE, "seo-map.js"), "window.SEO_MAP=" + JSON.stringify(map) + ";\n");
console.log(`${P.length} product pages, ${urls.length - 1 - P.length} category pages, sitemap with ${urls.length} URLs`);

// footer category links on the shop page
{ const f = path.join(SITE, "index.html"); let h = fs.readFileSync(f, "utf8");
  const links = D.categories.filter(c => P.some(p => p.cat === c.id)).map(c => `<a href="/category/${cSlug[c.id]}/">${esc(c.name)}</a>`).join("");
  h = h.replace(/<!--cats-->[\s\S]*?<!--\/cats-->/, `<!--cats--> ${links} <!--/cats-->`); fs.writeFileSync(f, h); }

// Shop page: structured data plus the default words in the raw HTML, so search engines read them without running scripts.
// The page's own script replaces these with the live admin values when it loads.
{ const f = path.join(SITE, "index.html"); let h = fs.readFileSync(f, "utf8");
  const SHIP_LIVE = "Figured live at checkout from the weight of your items and your ZIP code, shipped by USPS Priority Mail. Stall mats ship free to the 48 states. We also ship worldwide by USPS Priority Mail International; customs duties and taxes are paid by the buyer.";
  const ans = a => a === "SHIPPING" ? C.shippingText + " " + SHIP_LIVE : a === "RETURNS" ? C.returnsPolicy : a === "WARRANTY" ? C.warranty : a;
  const phone = "+1-" + C.phone;
  const ld = [
    { "@context": "https://schema.org", "@type": "OnlineStore", "@id": BASE + "/#store", name: "Dream Big Hidez", alternateName: "Buy Hidez", url: BASE + "/", logo: abs(D.images.logo), image: abs("images/black-suit-expo.jpg"),
      description: "Authorized USA agent for Hidez equine compression wear since 2015: masks, compression socks, ice socks, suits and neck wraps, with personal sizing help by call or text.",
      email: C.email, telephone: phone, foundingDate: "2015", areaServed: "Worldwide", knowsAbout: ["Equine compression wear", "Hidez compression suits", "Horse compression socks", "Horse sizing for compression wear"],
      sameAs: [C.facebook, C.instagram], hasMerchantReturnPolicy: RETURNS,
      contactPoint: { "@type": "ContactPoint", telephone: phone, email: C.email, contactType: "customer service", areaServed: "US", availableLanguage: "English" } },
    { "@context": "https://schema.org", "@type": "WebSite", "@id": BASE + "/#website", name: "Dream Big Hidez", alternateName: "Buy Hidez", url: BASE + "/", publisher: { "@id": BASE + "/#store" }, inLanguage: "en-US" },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: (D.faq || []).map(q => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: ans(q.a) } })) }
  ];
  h = h.replace(/<!--ld-->[\s\S]*?<!--\/ld-->/, "<!--ld-->" + ld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("") + "<!--/ld-->");
  const fill = (id, html) => { const re = new RegExp(`(<(\\w+)[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(</\\2>)`); if (!re.test(h)) throw new Error("missing #" + id); h = h.replace(re, (m, a, t, b) => a + html + b); };
  fill("heroTitle", esc(C.heroTitle)); fill("heroText", esc(C.heroText)); fill("heroSmall", esc(C.heroSmall || ""));
  fill("quoteText", esc(C.quote || "")); fill("aboutTitle", esc(C.aboutTitle)); fill("aboutText", esc(C.aboutText));
  fill("polShip", esc(C.shippingText + "\n\nShipping on this site: " + SHIP_LIVE)); fill("polReturn", esc(C.returnsPolicy)); fill("polWarranty", esc(C.warranty));
  fill("faqList", (D.faq || []).map((q, i) => `<details${i ? "" : " open"}><summary>${esc(q.q)}</summary><p>${esc(ans(q.a))}</p></details>`).join(""));
  fill("grid", P.map(p => `<a class="seo-card" href="/products/${pSlug[p.id]}/">${esc(p.name)} <b>${priceText(p)}</b></a>`).join(""));
  fs.writeFileSync(f, h); }

// Web app manifest, a plain-text guide for AI search tools, and a Google Merchant Center product feed.
fs.writeFileSync(path.join(SITE, "manifest.json"), JSON.stringify({ name: "Dream Big Hidez", short_name: "Buy Hidez", start_url: "/", display: "browser", background_color: "#ffffff", theme_color: "#141414",
  icons: [{ src: "/images/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/images/icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 1));
fs.writeFileSync(path.join(SITE, "llms.txt"), `# Dream Big Hidez (buyhidez.com)\n\n> Authorized USA agent for Hidez equine compression wear since 2015. Masks, compression socks, ice compression socks, compression suits and neck wraps for horses, with personal sizing help from Kate by call or text at ${C.phone} or ${C.email}.\n\n## Shop by category\n${D.categories.filter(c => P.some(p => p.cat === c.id)).map(c => `- [${c.name}](${BASE}/category/${cSlug[c.id]}/)`).join("\n")}\n\n## Products\n${P.map(p => `- [${p.name}](${BASE}/products/${pSlug[p.id]}/): ${priceText(p)}`).join("\n")}\n\n## Help\n- [Sizing and how to measure](${BASE}/#sizing)\n- [Frequently asked questions](${BASE}/#faq)\n- [Shipping, returns and warranty](${BASE}/#policies)\n`);
{ const gcat = { masks: "Animals & Pet Supplies > Pet Supplies > Horse Supplies", socks: "Animals & Pet Supplies > Pet Supplies > Horse Supplies", ice: "Animals & Pet Supplies > Pet Supplies > Horse Supplies", suits: "Animals & Pet Supplies > Pet Supplies > Horse Supplies", neck: "Animals & Pet Supplies > Pet Supplies > Horse Supplies" };
  const items = P.filter(p => p.photos[0] && p.id !== "p273021188").map(p => { const { lo } = priceInfo(p); const u = `${BASE}/products/${pSlug[p.id]}/`;
    return `<item><g:id>${p.id}</g:id><title>${xesc(p.name.slice(0, 150))}</title><description>${xesc((p.blurb || p.sub || p.name) + " Sold by Dream Big Hidez, authorized USA Hidez agent.")}</description><link>${u}</link><g:image_link>${xesc(abs(p.photos[0]))}</g:image_link>${p.photos.slice(1, 6).map(i => `<g:additional_image_link>${xesc(abs(i))}</g:additional_image_link>`).join("")}<g:availability>in_stock</g:availability><g:price>${lo.toFixed(2)} USD</g:price><g:brand>${/hidez/i.test(p.name) ? "Hidez" : "Dream Big Hidez"}</g:brand><g:condition>new</g:condition><g:shipping_weight>${p.lbs || (D.shipping.lbs || {})[p.cat] || 2} lb</g:shipping_weight><g:identifier_exists>no</g:identifier_exists><g:google_product_category>${xesc(gcat[p.cat] || "Animals & Pet Supplies > Pet Supplies > Horse Supplies")}</g:google_product_category><g:product_type>${xesc((D.categories.find(c => c.id === p.cat) || {}).name || "Shop")}</g:product_type></item>`; });
  fs.writeFileSync(path.join(SITE, "merchant-feed.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Dream Big Hidez</title><link>${BASE}/</link><description>Hidez equine compression wear from Dream Big Hidez</description>\n${items.join("\n")}\n</channel></rss>\n`); }
