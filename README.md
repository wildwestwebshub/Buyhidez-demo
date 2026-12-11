# buyhidez-demo

DEMO copy of the Dream Big Hidez shop (real shop: wildwestwebshub/buyhidez, buyhidez.com), used to show prospective clients the shop and the admin side of a working store.

- Own Cloudflare Worker `buyhidez-demo`, own D1 database `buyhidez-demo` and R2 bucket `buyhidez-demo-photos`. It never touches the real shop's database, photos or keys.
- `demo.js` holds everything demo-only: made-up orders, customers, messages and gift cards; checkout saves orders without charging; sample shipping labels; "Demo store" banners; robots block.
- Live payment, PayPal, Shippo and email keys are ignored even if added. Only Stripe `sk_test_` and Shippo `shippo_test_` keys would be used.
- Resets to sample data every night at 2 AM Central (cron in `wrangler.jsonc`), and from the "Reset demo now" button in the admin.
- Product photos load from the real shop's public `/media/` links (read only).
- Admin: `/admin.html`, demo password is in `wrangler.jsonc` (`ADMIN_PASSWORD`).
- Push to `main` to deploy (Cloudflare Workers Git integration).
- To pull in later changes from the real shop, copy `site/` and `worker.js` changes over, keeping the demo hooks (search worker.js for "demo" and "DEMO") and the sample discount codes in `site/data.js`.
