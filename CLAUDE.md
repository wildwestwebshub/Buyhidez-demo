# Editing rules (DEMO copy of Dream Big Hidez, buyhidez.com)

- THIS REPO IS THE DEMO STORE (see README.md). Never bind it to the real shop's D1 (buyhidez) or R2 (buyhidez-photos), never add live payment, Shippo or email keys, keep the banners and the robots block. Discount codes and riders here are samples.

- All site files are in `site/`. `index.html` is the public shop, `admin.html` is the owner's admin, shared data and prices are in `data.js`, styles in `styles.css`.
- Keep the store's own wording, product names and prices exactly as given unless Kate asks to change them.
- Photos go in `site/images/`; keep each under about 600 KB (max 1800 px on the long edge). Use the client's original photo files.
- Push to `main` to deploy (Cloudflare Workers Git integration). Never use a zip or drag-and-drop upload.
- No Claude or Anthropic traces on any page in `site/`.
- Admin must be behind Cloudflare Access before real go-live.
- Test every change at phone (390 px) and desktop widths.
- One business email everywhere: kate@buyhidez.com. Phone 913-752-7600 (call or text).
- Mark anything made up as a placeholder and say so.
- Look: professional therapy product. No horseshoes or clip-art graphics (Kate, Dec 4); backgrounds get only a subtle texture.
- Organnact products are removed from the store (Kate, Dec 4).

## Voice rules (from Kate's research)

- No em dashes.
- Never use "cure", "treatment", "heals", "reduces pain" or "inflammation", in text or in graphics. Describe what the product does (steady pressure, holds ice against the leg).
- Testimonials say "owners reported" and add "every horse is different".
- Named customer stories only with permission (Andrea Smith and Kayla Morrison are not cleared).
- Wherever results are described, add: use only on a horse with no fever, and talk to your vet.
- Don't guess what mask ears add. The year is "since 2015" (Kate, Dec 4, 2026).

## SEO pages

- After changing products, categories or charts in `data.js`, run `node tools/build-pages.mjs` and commit what it generates (`site/products/`, `site/category/`, then delete `site/sitemap.xml` and `site/merchant-feed.xml`; `seo-map.json`, `site/seo-map.js`, footer category links in `index.html`). The worker serves its own robots.txt (Disallow all).
- `worker.js` 301-redirects old Ecwid product and category links using `seo-map.json`. Don't rename product slugs once live.
- Suit sizing follows the official Hidez "How To Measure" chart (Kate, Dec 6): height ground to top of withers; total heart girth vertical, just behind the front legs, over the withers; half-hands; Standard, Mid and Max fits. Every made-to-order suit asks for the cut and girth (Kate, Dec 6); display suits are fixed.
