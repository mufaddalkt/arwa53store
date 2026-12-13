# Arwa 53 Collection — arwa53.com

Storefront for **Arwa 53 Collection**, a boutique for designer gold-finish fashion jewellery in Najmi Bagh, Banswara, Rajasthan.
Live at <https://arwa53.com> (Vercel, project `arwa53store`).

## What's on the site

- Animated hero with a live "open now / closed" status, story-style showreel and floating product cards
- Category tiles, a "most-loved" rail, and a filterable / sortable / searchable catalogue (59 pieces)
- Product quick view with hover zoom, previous/next browsing, share links (`/#piece=ring_3`) and WhatsApp inquiry
- Saved pieces drawer that sends the whole list to WhatsApp in one tap
- Lookbook reels, "our promise" section, FAQ, and a visit section with map, hours, directions and call buttons
- Mobile quick-action dock, scroll progress bar, gold-dust ambience (respects *reduce motion*)
- Hidden staff console (see below), SEO metadata and `JewelryStore` structured data

## Project layout

```
index.html          page shell (SEO tags, intro loader) — loads assets/app.css + assets/app.js
src/                source code (React + plain CSS)
  data.js           brand tokens, store details, catalogue, helpers
  sections.jsx      header, hero, tiles, catalogue, lookbook, promise, FAQ, visit, footer
  overlays.jsx      product quick view, wishlist drawer, search
  effects.jsx       scroll progress, gold dust, cursor sparkle
  admin.jsx         hidden staff console
  styles.css        design system (Tailwind is only used by the staff console)
assets/             BUILT files (committed so Vercel can serve them as-is)
images/ media/      product photos (WebP/JPG), logo and icons
api/                Vercel serverless functions (admin login, visit analytics)
video1-5.mp4        showreel / lookbook videos
```

## Working on the site

```bash
npm install          # once
npm run build:site   # bundles src/ into assets/ and updates the cache-busting hashes in index.html
npm run dev          # local preview at http://localhost:5173
```

`assets/` is committed on purpose: Vercel serves the repository as a static site, so **run `npm run build:site` and commit the result before pushing**.

To change products or prices permanently, edit `src/data.js` (`DEFAULT_PRODUCTS`) and bump `CATALOG_BUILD_VERSION` so every visitor's browser picks up the new catalogue.

## Staff console

Opens with any of: `Ctrl/Cmd + Shift + A`, the `#admin` URL hash, triple-clicking the logo, or the "Staff login" link in the footer.
The password is the `ADMIN_PASSWORD` environment variable in the Vercel project (Settings → Environment Variables). There is no built-in default password.

> Note: edits made in the staff console (new pieces, price changes, store details) are saved in **that browser only** (localStorage). They are not shared with other visitors. To change the public catalogue, edit `src/data.js`.

## Store details

- **Address:** HC2W+PRQ, Near Mewad Hospital, Opposite Vaibhav Opticals, Najmi Bagh, Nai Abadi, Banswara, Rajasthan 327001
- **Hours:** Mon–Sat 10:30 AM – 8:30 PM · Sun 11:00 AM – 6:00 PM
- **Phone / WhatsApp:** +91 8949540902 · +91 8619338794

MIT licensed.
