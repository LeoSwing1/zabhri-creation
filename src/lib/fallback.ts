import type { Category, Product, StoreSettings } from './types';

/**
 * Demo catalogue used when Supabase env vars are not set.
 * Mirrors supabase/seed.sql so the site runs before the database is wired up.
 *
 * Carries demo rates so the full shop works immediately. A product with no price
 * still falls back to "Price on request" and the enquiry flow, so the shop keeps working
 * while a single item is being re-rated.
 */

export const FALLBACK_SETTINGS: StoreSettings = {
  id: 1,
  free_ship_above: 999,
  ship_flat: 79,
  cod_enabled: false,
  cod_max: 5000,
  whatsapp_number: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '919999758527',
  store_phone: process.env.NEXT_PUBLIC_STORE_PHONE ?? '+91 99997 58527',
  // blank until the business email exists; nothing shows an empty address
  // STORE_EMAIL first: NEXT_PUBLIC_* is inlined at build time, so a value set
  // afterwards on the host would never appear. In production this comes from
  // the database anyway, set on the admin Settings page.
  store_email: process.env.STORE_EMAIL ?? process.env.NEXT_PUBLIC_STORE_EMAIL ?? '',
  announcement: 'Handmade in our own workshop · Bulk orders welcome',
};

export const FALLBACK_CATEGORIES: Category[] = [
  { id: 'c-black-gold', slug: 'black-gold', name_en: 'Black & Gold',      name_hi: 'ब्लैक व गोल्ड',   icon: 'i-bead-gold',  sort: 1 },
  { id: 'c-classic',    slug: 'classic',    name_en: 'Classic Evil Eye',  name_hi: 'नज़र रक्षा',       icon: 'i-bead-eye',   sort: 2 },
  { id: 'c-colour',     slug: 'colour',     name_en: 'Colour & Wood',     name_hi: 'रंगीन',            icon: 'i-bead-wood',  sort: 3 },
  { id: 'c-mala',       slug: 'mala',       name_en: 'Mala & Pendants',   name_hi: 'माला व पेंडेंट',   icon: 'i-mala-skull', sort: 4 },
  { id: 'c-sets',       slug: 'sets',       name_en: 'Couple Sets',       name_hi: 'जोड़ी',            icon: 'i-bead-pair',  sort: 5 },
  // The second line out of the same workshop. Empty until the photos land —
  // the shop hides a category with nothing in it, so this is safe to ship.
  { id: 'c-decor',      slug: 'decor',      name_en: 'Devotional Décor',  name_hi: 'पूजा व सजावट',     icon: 'i-bead-wood',  sort: 6 },
];

type Seed = {
  slug: string; en: string; hi: string; blurb: string; desc: string;
  cat: string; tag: string | null; icon: string; material: string;
  featured?: boolean; images: string[];
};

/**
 * Demo rates so the whole shop — basket, buy now, checkout — works out of the box.
 * Replace them with the client's real rates in Admin → Products; the database
 * seed deliberately leaves price null so a live store never inherits these.
 */
// Pieces the workshop will string to order with a name on them.
const PERSONALISE = new Set(['black-gold-evil-eye', 'couple-evil-eye-set', 'skull-mala-tassel']);

const DEMO_PRICE: Record<string, [number, number]> = {
  'black-gold-evil-eye': [499, 899],
  'gold-accent-evil-eye': [649, 1099],
  'royal-blue-evil-eye': [399, 699],
  'pearl-black-evil-eye': [449, 799],
  'silver-steel-evil-eye': [599, 999],
  'rainbow-wood-evil-eye': [299, 549],
  'sunset-orange-evil-eye': [349, 599],
  'skull-mala-tassel': [899, 1499],
  'couple-evil-eye-set': [849, 1499],
};

const SEED: Seed[] = [
  {
    slug: 'black-gold-evil-eye', en: 'Black & Gold Evil Eye Bracelet', hi: 'ब्लैक गोल्ड नज़र ब्रेसलेट',
    blurb: 'The one you reach for every day — black beads, gold spacers, a single blue eye.',
    desc: 'Our most-ordered bracelet. Polished black beads strung with gold-finish spacer rings and one blue evil eye at the centre, hand-strung on a strong elastic cord so it slips on without a clasp. Light enough to wear all day, and it sits well next to a watch. Comes in a gift pouch.',
    cat: 'black-gold', tag: 'BESTSELLER', icon: 'i-bead-gold', material: 'Glass beads, gold-finish spacers', featured: true,
    images: ['/products/black-gold-evil-eye-1.jpg','/products/black-gold-evil-eye-2.jpg','/products/black-gold-evil-eye-3.jpg','/products/black-gold-evil-eye-4.jpg','/products/black-gold-evil-eye-5.jpg','/products/black-gold-evil-eye-6.jpg'],
  },
  {
    slug: 'gold-accent-evil-eye', en: 'Gold Accent Evil Eye Bracelet', hi: 'गोल्ड नज़र ब्रेसलेट',
    blurb: 'Several eyes, gold rondelles between — a little more dressed up.',
    desc: 'Blue evil eye beads alternating with black glass and gold-finish rondelles all the way round. Brighter than the single-eye design and it photographs beautifully, so it is the one people pick for gifting at weddings and festivals.',
    cat: 'black-gold', tag: 'PREMIUM', icon: 'i-bead-gold', material: 'Glass beads, gold-finish rondelles', featured: true,
    images: ['/products/gold-accent-evil-eye-1.jpg','/products/gold-accent-evil-eye-2.jpg','/products/gold-accent-evil-eye-3.jpg','/products/gold-accent-evil-eye-4.jpg'],
  },
  {
    slug: 'royal-blue-evil-eye', en: 'Royal Blue Evil Eye Bracelet', hi: 'रॉयल ब्लू नज़र ब्रेसलेट',
    blurb: 'Blue eyes all the way round, nothing else. The classic.',
    desc: 'The original nazar bracelet — deep blue evil eye beads set against glossy black, with no metal at all. Unisex, and the one most people mean when they ask for an evil eye bracelet.',
    cat: 'classic', tag: 'CLASSIC', icon: 'i-bead-eye', material: 'Glass evil eye beads', featured: true,
    images: ['/products/royal-blue-evil-eye-1.jpg'],
  },
  {
    slug: 'pearl-black-evil-eye', en: 'Pearl & Black Evil Eye Bracelet', hi: 'पर्ल ब्लैक नज़र ब्रेसलेट',
    blurb: 'Pearl white against black, one eye at the centre.',
    desc: 'Pearl-finish beads alternating with black, and a single large evil eye at the centre. Softer than the all-black designs — it suits lighter outfits and reads more formal.',
    cat: 'classic', tag: null, icon: 'i-bead-eye', material: 'Pearl-finish and glass beads',
    images: ['/products/pearl-black-evil-eye-1.jpg'],
  },
  {
    slug: 'silver-steel-evil-eye', en: 'Silver Steel Evil Eye Bracelet', hi: 'सिल्वर नज़र ब्रेसलेट',
    blurb: 'Mirror-finish steel beads with three blue eyes.',
    desc: 'Smooth silver-tone beads with three evil eyes across the front. The heaviest of our bracelets and the most unisex — this is the one men pick most often.',
    cat: 'classic', tag: 'UNISEX', icon: 'i-bead-eye', material: 'Steel-finish beads, glass eyes',
    images: ['/products/silver-steel-evil-eye-1.jpg'],
  },
  {
    slug: 'rainbow-wood-evil-eye', en: 'Rainbow Wood Evil Eye Bracelet', hi: 'रंगीन लकड़ी नज़र ब्रेसलेट',
    blurb: 'Painted wooden beads in seven colours with a single eye.',
    desc: 'Light wooden beads painted in bright colours, finished with black glass and one blue evil eye. The lightest bracelet we make — children and teenagers wear it most, and it is the easiest one to stack with others.',
    cat: 'colour', tag: 'LIGHTWEIGHT', icon: 'i-bead-wood', material: 'Painted wood, glass eye',
    images: ['/products/rainbow-wood-evil-eye-1.jpg','/products/rainbow-wood-evil-eye-2.jpg'],
  },
  {
    slug: 'sunset-orange-evil-eye', en: 'Sunset Orange Evil Eye Bracelet', hi: 'ऑरेंज नज़र ब्रेसलेट',
    blurb: 'Warm orange and black, with one eye.',
    desc: 'Matte orange beads against black glass with a single evil eye. A warmer, more casual look than the blue designs — it goes with festival and everyday wear alike.',
    cat: 'colour', tag: null, icon: 'i-bead-wood', material: 'Glass beads',
    images: ['/products/sunset-orange-evil-eye-1.jpg'],
  },
  {
    slug: 'skull-mala-tassel', en: 'Skull Mala with Tassel', hi: 'स्कल माला',
    blurb: 'Double-strand black mala, antique gold skull, red tassel.',
    desc: 'A long double-strand mala of black beads with an antique gold-finish skull pendant and a red silk tassel. Worn long or doubled at the neck. Our boldest piece, and the one that gets picked for photoshoots.',
    cat: 'mala', tag: 'STATEMENT', icon: 'i-mala-skull', material: 'Glass beads, alloy pendant, silk tassel', featured: true,
    images: ['/products/skull-mala-tassel-1.jpg','/products/skull-mala-tassel-2.jpg'],
  },
  {
    slug: 'couple-evil-eye-set', en: 'Couple Evil Eye Set', hi: 'कपल नज़र सेट',
    blurb: 'Two matching bracelets — one each.',
    desc: 'Two evil eye bracelets made as a pair, one slightly smaller than the other. Sold as a set in a single gift box, so it needs no extra wrapping.',
    cat: 'sets', tag: 'GIFT SET', icon: 'i-bead-pair', material: 'Glass evil eye beads',
    images: ['/products/couple-evil-eye-set-1.jpg'],
  },
];

export const FALLBACK_PRODUCTS: Product[] = SEED.map((s, i) => {
  const cat = FALLBACK_CATEGORIES.find((c) => c.slug === s.cat)!;
  return {
    id: `p-${s.slug}`,
    slug: s.slug,
    name_en: s.en,
    name_hi: s.hi,
    blurb: s.blurb,
    description: s.desc,
    category_id: cat.id,
    price: DEMO_PRICE[s.slug]?.[0] ?? null,
    mrp: DEMO_PRICE[s.slug]?.[1] ?? null,
    tag: s.tag,
    icon: s.icon,
    images: s.images,
    metal: s.material,
    personalisable: PERSONALISE.has(s.slug),
    is_featured: !!s.featured,
    is_active: true,
    sort: i + 1,
    created_at: new Date().toISOString(),
    categories: { slug: cat.slug, name_en: cat.name_en, name_hi: cat.name_hi },
    product_variants: [
      {
        id: `v-${s.slug}-free`,
        product_id: `p-${s.slug}`,
        label: s.cat === 'mala' ? 'One size' : 'Free size (stretch)',
        price_delta: 0,
        stock: 0,
        track_stock: false,
        low_stock_at: 5,
        sort: 1,
      },
    ],
  };
});

/** Brand imagery used outside the catalogue. */
export const BRAND_IMAGES = {
  lifestyle: ['/products/brand-1.jpg', '/products/brand-2.jpg', '/products/brand-3.jpg', '/products/brand-4.jpg'],
  workshop: ['/products/workshop-1.jpg', '/products/workshop-2.jpg'],
};
