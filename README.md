# Arwa 53 Collection — arwa53.com

Storefront for **Arwa 53 Collection**, a boutique for artificial jewellery with a gold look in Najmi Bagh, Banswara, Rajasthan.
Live at <https://arwa53.com> (Vercel, project `arwa53store`).

## What's on the site

- **The light.** One lamp follows the cursor, a finger or the phone's tilt, and the stones in every piece flash as the angle changes (`src/light.js`)
- Hero with the film mirror; nothing is ever placed over the films, and the pause control sits below them
- Shop counter: filter, sort, search, and a `+` that puts a piece in the visitor's tray
- Large view of each piece with the original shop photo, share link (`/#piece=ring_3`) and WhatsApp
- "Shop by budget": lays out pieces that fit an amount
- The tray: chosen pieces with a total, sent to WhatsApp in one tap
- FAQ, opening hours with live open/closed status, map, and the hidden staff console

Wording rule: this is artificial jewellery. Never write that anything is gold or a real gem. No resizing, no custom orders.

## Project layout

```
index.html          page shell (SEO tags), loads assets/app.css + assets/app.js
src/data.js         store details, catalogue, helpers
src/light.js        the lamp and the stone glints
src/piece.jsx       draws one piece (cut-out + glints, or the shop photo)
src/cutouts.json    which pieces have a cut-out, and where their stones are
src/sections.jsx    page sections          src/overlays.jsx  large view, tray, search
src/admin.jsx       staff console          src/styles.css    all styling
assets/             BUILT files (committed so Vercel can serve them as-is)
cutouts/            jewellery with the background removed (900px and -sm 440px)
images/ media/      shop photos, logo, velvet texture, films with posters
api/admin.js        staff login
video1-5.mp4        original films (the site uses the smaller ones in media/films)
```

A piece without a cut-out, or whose photo was replaced, automatically shows its normal photo in a gold frame.
Bangles 3, 11, 17, 32 and 33 have no cut-out because the background could not be removed without losing part of the piece.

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
