/* ------------------------------------------------------------------ */
/*  Arwa 53 Collection — brand tokens, store details and catalogue     */
/* ------------------------------------------------------------------ */

// Brand tokens (the admin console still reads these)
export const C = {
  gold: '#C9A227',
  goldLight: '#E8C468',
  goldDark: '#9C7A1C',
  blush: '#F8D5B8',
  peach: '#FBE3CC',
  cream: '#FFF8F0',
  ink: '#2B1F14',
  inkSoft: '#7A6650',
  inkFaint: '#B29F8A',
  diamond: '#F4F4F2',
  red: '#B4544A',
  redSoft: '#F3DAD6',
};

export const LOGO_SRC = 'media/logo.webp';
export const CATEGORIES = ['All', 'Rings', 'Earrings', 'Chains', 'Bracelets'];

export const CATEGORY_COPY = {
  All: {
    eyebrow: 'The full boutique',
    title: 'Every piece, one beautiful place',
    text: 'Artificial jewellery that looks like gold — rings, earrings, chains and bangles with sparkling crystal stones. Tap anything you love to see it up close.',
  },
  Rings: {
    eyebrow: 'Rings',
    title: 'Little crowns for your fingers',
    text: 'Pavé blossoms, sunbursts and statement cocktail rings set with sparkling crystals.',
  },
  Earrings: {
    eyebrow: 'Earrings',
    title: 'Drops, studs and tassels that catch the light',
    text: 'From delicate tassel drops to crystal-heavy studs, made to move when you do.',
  },
  Chains: {
    eyebrow: 'Chains',
    title: 'Layer them. Wear them long.',
    text: 'Link chains, flat weaves and charm chains with a rich, warm gold look. Artificial jewellery, made to be layered.',
  },
  Bracelets: {
    eyebrow: 'Bangles & bracelets',
    title: 'Stack a story on your wrist',
    text: 'Slim crystal bangles, clasp bracelets and signature statement cuffs.',
  },
};

/* ------------------------------------------------------------------ */
/*  Store                                                              */
/* ------------------------------------------------------------------ */
export const DEFAULT_STORE_INFO = {
  name: 'Arwa 53 Collection',
  tagline: 'Exclusive Artificial & Designer Fashion Jewellery Collection',
  address:
    'HC2W+PRQ, Near Mewad Hospital, Opposite Vaibhav Opticals, Najmi Bagh, Nai Abadi, Banswara, Rajasthan 327001, India',
  shortAddress: 'Najmi Bagh, Nai Abadi, Banswara, Rajasthan',
  plusCode: 'HC2W+PRQ, Banswara',
  coordinates: '23.551843, 74.447071',
  phone1: '+91 8949540902',
  phone2: '+91 8619338794',
  phone1Raw: '918949540902',
  phone2Raw: '918619338794',
  contacts: [
    { number: '+91 8949540902', label: 'Primary Concierge & Orders', raw: '918949540902' },
    { number: '+91 8619338794', label: 'Store Support & Visit Inquiries', raw: '918619338794' },
  ],
  hours: [
    { days: 'Monday – Saturday', time: '10:30 AM – 8:30 PM', badge: 'Open Daily' },
    { days: 'Sunday', time: '11:00 AM – 6:00 PM', badge: 'Weekend Hours' },
  ],
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=23.551843,74.447071',
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=74.4420%2C23.5480%2C74.4520%2C23.5560&layer=mapnik&marker=23.551843%2C74.447071',
  whatsappUrl:
    'https://wa.me/918949540902?text=Hello%20Arwa%2053%20Collection%2C%20I%20would%20like%20to%20inquire%20about%20visiting%20your%20store%20at%20Nai%20Abadi%2C%20Banswara.',
  whatsappUrl2:
    'https://wa.me/918619338794?text=Hello%20Arwa%2053%20Collection%2C%20I%20would%20like%20to%20inquire%20about%20your%20jewellery%20collection.',
  features: [
    'In-Store Try-on & Styling',
    'Artificial Jewellery, Gold-Look Finish',
    'Gift-Ready Packaging',
    'WhatsApp Concierge',
  ],
};

export function loadStoreInfo() {
  try {
    const raw = localStorage.getItem('arwa53_custom_store_info');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.mapEmbedUrl && parsed.mapEmbedUrl.includes('maps.google.com')) {
        parsed.mapEmbedUrl = DEFAULT_STORE_INFO.mapEmbedUrl;
      }
      return { ...DEFAULT_STORE_INFO, ...parsed };
    }
  } catch (e) {}
  return DEFAULT_STORE_INFO;
}

/* ------------------------------------------------------------------ */
/*  Catalogue                                                          */
/* ------------------------------------------------------------------ */
const RING_DESC =
  'An artificial fashion ring with a warm gold-look finish, set with sparkling crystal stones that catch every bit of light.';
const EARRING_DESC =
  'Light, statement-making artificial earrings with a warm gold-look finish and sparkling crystal accents. Easy to wear from day to night.';
const CHAIN_DESC =
  'An artificial designer chain with a rich gold-look finish. Wear it solo or layer it with your favourites.';
const BRACELET_DESC =
  'An artificial gold-look bangle with detailed stonework, designed to sit beautifully on its own or in a stack.';

const ring = (n, name, price, badge) => ({
  id: `ring_${n}`, name, category: 'Rings', price, image: `images/rings/image_${n}.webp?v=2`, badge, desc: RING_DESC,
});
const earring = (n, name, price, badge) => ({
  id: `earring_${n}`, name, category: 'Earrings', price, image: `images/earrings/image_${n}.webp?v=2`, badge, desc: EARRING_DESC,
});
const chain = (n, name, price, badge) => ({
  id: `chain_${n}`, name, category: 'Chains', price, image: `images/chains/image_${n}.webp?v=2`, badge, desc: CHAIN_DESC,
});
const bangle = (n, name, badge) => ({
  id: `img${n}`, name, category: 'Bracelets', price: 320, image: `images/bracelets/image_${n}.jpg?v=2`, badge, desc: BRACELET_DESC,
});

export const DEFAULT_PRODUCTS = [
  // Rings
  ring(1, 'Blooming Halo Cluster Ring', 200, 'New Arrival'),
  ring(2, 'Petal Pavé Cluster Ring', 200, 'Signature'),
  ring(3, 'Regal Square Pavé Ring', 200, 'Bestseller'),
  ring(4, 'Rosette Swirl Cocktail Ring', 200),
  ring(5, 'Starburst Rosette Ring', 200, 'New Arrival'),
  ring(6, 'Whirl Blossom Ring', 200),
  ring(7, 'Grand Sunburst Pavé Ring', 200, 'Signature'),
  ring(8, 'Crown Pavé Statement Ring', 200),
  ring(9, 'Filigree Lotus Ring', 200),

  // Earrings
  earring(1, 'Ruby-Tone Tassel Drops', 170, 'New Arrival'),
  earring(2, 'Star Blossom Tassel Earrings', 170, 'Signature'),
  earring(3, 'Fan Leaf Teardrop Earrings', 170, 'Bestseller'),
  earring(4, 'Twin Halo Ring Studs', 170),
  earring(5, 'Serpentine Flower Drops', 170, 'New Arrival'),
  earring(6, 'Floral Vine Drop Earrings', 170),
  earring(7, 'Triangle Halo Crystal Drops', 170, 'Signature'),
  earring(8, 'Sunburst Crystal Drop Earrings', 170, 'Bestseller'),
  earring(9, 'Ginkgo Fan Cluster Earrings', 170),

  // Chains
  chain(1, 'Oval Link Gold-Look Chain', 150, 'New Arrival'),
  chain(2, 'Flat Link Layer Chain', 225, 'Signature'),
  chain(3, 'Emerald-Tone Charm Chain', 250, 'Bestseller'),
  chain(5, 'Flat Byzantine Chain', 170, 'New Arrival'),
  chain(6, 'Filigree Bead Chain', 160),
  chain(7, 'Teardrop Pendant Chain', 160, 'Signature'),
  chain(8, 'Layered Rope Chain', 200),
  chain(9, 'Slim Snake Chain', 225),

  // Bangles & bracelets
  bangle(1, 'Butterfly Crystal Bangle', 'Signature'),
  bangle(2, 'Link Row Bangle'),
  bangle(3, 'Black Clover Bangle', 'Bestseller'),
  bangle(4, 'Crystal Blossom Bangle'),
  bangle(5, 'Clover Charm Bangle'),
  bangle(6, 'Monogram Bangle'),
  bangle(7, 'Marquise Rectangle Bangle'),
  bangle(8, 'Lattice Gem Bangle', 'Bestseller'),
  bangle(9, 'Triple Band Bangle'),
  bangle(10, 'Marquise Lace Bangle'),
  bangle(11, 'Knot Bangle'),
  bangle(12, 'Nail Bangle'),
  bangle(13, 'Crystal Row Bangle'),
  bangle(14, 'Wavy Pavé Bangle'),
  bangle(15, 'Sapphire-Tone Drop Bangle'),
  bangle(16, 'Infinity Weave Bangle'),
  bangle(17, 'Halo Flower Bracelet'),
  bangle(18, 'Twin Row Bangle'),
  bangle(19, 'Abalone Star Bracelet'),
  bangle(20, 'Ivory Bar Bangle'),
  bangle(21, 'Emerald-Tone Row Bangle'),
  bangle(22, 'Floral Link Bangle'),
  bangle(23, 'Pavé Knot Bangle'),
  bangle(24, 'Ruby-Tone Nail Bangle'),
  bangle(25, 'Infinity Flower Bangle'),
  bangle(26, 'Medallion Bangle'),
  bangle(27, 'Star Pendant Bracelet'),
  bangle(28, 'Floral Medallion Bracelet'),
  bangle(29, 'Abalone Burst Bracelet'),
  bangle(30, 'Rosette Bracelet'),
  bangle(31, 'Compass Star Bracelet'),
  bangle(32, 'Pearl Square Bracelet'),
  bangle(33, 'Abalone Heart Bracelet'),
];

// Bump this whenever the default catalogue changes so every device re-syncs.
export const CATALOG_BUILD_VERSION = 'arwa53_v8_20261213_artificial';

export function loadProducts() {
  try {
    const cachedVersion = localStorage.getItem('arwa53_build_version');
    if (cachedVersion !== CATALOG_BUILD_VERSION) {
      localStorage.setItem('arwa53_build_version', CATALOG_BUILD_VERSION);
      localStorage.removeItem('arwa53_custom_products');
      return DEFAULT_PRODUCTS;
    }
    const raw = localStorage.getItem('arwa53_custom_products');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const defaultMap = new Map(DEFAULT_PRODUCTS.map((p) => [p.id, p]));
        const updated = parsed
          .filter((p) => p.id !== 'chain_4')
          .map((p) => {
            const def = defaultMap.get(p.id);
            if (!def) return p;
            return {
              ...def,
              ...p,
              price: p.isCustomPrice && p.price ? Number(p.price) : def.price,
              name: p.name || def.name,
              category: def.category,
              desc: p.desc || def.desc,
              image: p.image || def.image,
              badge: p.badge !== undefined ? p.badge : def.badge,
            };
          });
        const have = new Set(updated.map((p) => p.id));
        DEFAULT_PRODUCTS.forEach((p) => { if (!have.has(p.id)) updated.push(p); });
        return updated;
      }
    }
  } catch (e) {}
  return DEFAULT_PRODUCTS;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
export function formatINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function loadWishlist() {
  try {
    const raw = localStorage.getItem('arwa53-wishlist');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function waLink(raw, text) {
  return `https://wa.me/${raw}?text=${encodeURIComponent(text)}`;
}

/* Is the boutique open right now? Computed in India Standard Time. */
export function storeStatus(now = new Date()) {
  const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
  const day = ist.getDay(); // 0 = Sunday
  const mins = ist.getHours() * 60 + ist.getMinutes();
  const open = day === 0 ? 11 * 60 : 10 * 60 + 30;
  const close = day === 0 ? 18 * 60 : 20 * 60 + 30;
  const fmt = (m) => {
    const h = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    return `${((h + 11) % 12) + 1}:${mm} ${h >= 12 ? 'PM' : 'AM'}`;
  };
  if (mins >= open && mins < close) {
    return { open: true, label: 'Open now', detail: `Closes at ${fmt(close)}` };
  }
  if (mins < open) {
    return { open: false, label: 'Closed', detail: `Opens today at ${fmt(open)}` };
  }
  const nextOpen = (day + 1) % 7 === 0 ? 11 * 60 : 10 * 60 + 30;
  return { open: false, label: 'Closed', detail: `Opens tomorrow at ${fmt(nextOpen)}` };
}

/* Shareable deep link for a piece:  https://arwa53.com/#piece=ring_3 */
export function pieceUrl(id) {
  return `${window.location.origin}${window.location.pathname}#piece=${id}`;
}

/* Small (480px) version of a product photo, plus a srcset for responsive cards. */
export function thumbOf(src) {
  return typeof src === 'string' ? src.replace(/(image_\d+)\.(webp|jpg)\?v=2$/, '$1-sm.$2?v=2') : src;
}
export function imgSet(src) {
  const sm = thumbOf(src);
  return sm !== src ? `${sm} 480w, ${src} 960w` : undefined;
}
