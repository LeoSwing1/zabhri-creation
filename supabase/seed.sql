-- =============================================================
-- Zabhri Creations — seed catalogue
-- Run AFTER schema.sql. Safe to re-run: it upserts on slug.
--
-- Prices are deliberately NULL. The storefront shows "Price on request"
-- and routes to the enquiry flow. Set a price in the admin (or here) and
-- that product becomes buyable immediately — no code change needed.
-- =============================================================

insert into categories (slug, name_en, name_hi, icon, sort) values
  ('black-gold', 'Black & Gold',     'ब्लैक व गोल्ड',  'i-bead-gold',  1),
  ('classic',    'Classic Evil Eye', 'नज़र रक्षा',      'i-bead-eye',   2),
  ('colour',     'Colour & Wood',    'रंगीन',          'i-bead-wood',  3),
  ('mala',       'Mala & Pendants',  'माला व पेंडेंट', 'i-mala-skull', 4),
  ('sets',       'Couple Sets',      'जोड़ी',          'i-bead-pair',  5),
  ('decor',      'Devotional Décor', 'पूजा व सजावट',   'i-bead-wood',  6)
on conflict (slug) do update
  set name_en = excluded.name_en, name_hi = excluded.name_hi,
      icon = excluded.icon, sort = excluded.sort;

-- ---------------------------------------------------------------
with cat as (select id, slug from categories)
insert into products (slug, name_en, name_hi, blurb, description, category_id, price, mrp, tag, icon, metal, images, is_featured, sort)
values
  ('black-gold-evil-eye', 'Black & Gold Evil Eye Bracelet', 'ब्लैक गोल्ड नज़र ब्रेसलेट',
   'The one you reach for every day — black beads, gold spacers, a single blue eye.',
   'Our most-ordered bracelet. Polished black beads strung with gold-finish spacer rings and one blue evil eye at the centre, hand-strung on a strong elastic cord so it slips on without a clasp. Light enough to wear all day, and it sits well next to a watch. Comes in a gift pouch.',
   (select id from cat where slug='black-gold'), null, null, 'BESTSELLER', 'i-bead-gold', 'Glass beads, gold-finish spacers',
   array['/products/black-gold-evil-eye-1.jpg','/products/black-gold-evil-eye-2.jpg','/products/black-gold-evil-eye-3.jpg','/products/black-gold-evil-eye-4.jpg','/products/black-gold-evil-eye-5.jpg','/products/black-gold-evil-eye-6.jpg'],
   true, 1),

  ('gold-accent-evil-eye', 'Gold Accent Evil Eye Bracelet', 'गोल्ड नज़र ब्रेसलेट',
   'Several eyes, gold rondelles between — a little more dressed up.',
   'Blue evil eye beads alternating with black glass and gold-finish rondelles all the way round. Brighter than the single-eye design and it photographs beautifully, so it is the one people pick for gifting at weddings and festivals.',
   (select id from cat where slug='black-gold'), null, null, 'PREMIUM', 'i-bead-gold', 'Glass beads, gold-finish rondelles',
   array['/products/gold-accent-evil-eye-1.jpg','/products/gold-accent-evil-eye-2.jpg','/products/gold-accent-evil-eye-3.jpg','/products/gold-accent-evil-eye-4.jpg'],
   true, 2),

  ('royal-blue-evil-eye', 'Royal Blue Evil Eye Bracelet', 'रॉयल ब्लू नज़र ब्रेसलेट',
   'Blue eyes all the way round, nothing else. The classic.',
   'The original nazar bracelet — deep blue evil eye beads set against glossy black, with no metal at all. Unisex, and the one most people mean when they ask for an evil eye bracelet.',
   (select id from cat where slug='classic'), null, null, 'CLASSIC', 'i-bead-eye', 'Glass evil eye beads',
   array['/products/royal-blue-evil-eye-1.jpg'],
   true, 3),

  ('pearl-black-evil-eye', 'Pearl & Black Evil Eye Bracelet', 'पर्ल ब्लैक नज़र ब्रेसलेट',
   'Pearl white against black, one eye at the centre.',
   'Pearl-finish beads alternating with black, and a single large evil eye at the centre. Softer than the all-black designs — it suits lighter outfits and reads more formal.',
   (select id from cat where slug='classic'), null, null, null, 'i-bead-eye', 'Pearl-finish and glass beads',
   array['/products/pearl-black-evil-eye-1.jpg'],
   false, 4),

  ('silver-steel-evil-eye', 'Silver Steel Evil Eye Bracelet', 'सिल्वर नज़र ब्रेसलेट',
   'Mirror-finish steel beads with three blue eyes.',
   'Smooth silver-tone beads with three evil eyes across the front. The heaviest of our bracelets and the most unisex — this is the one men pick most often.',
   (select id from cat where slug='classic'), null, null, 'UNISEX', 'i-bead-eye', 'Steel-finish beads, glass eyes',
   array['/products/silver-steel-evil-eye-1.jpg'],
   false, 5),

  ('rainbow-wood-evil-eye', 'Rainbow Wood Evil Eye Bracelet', 'रंगीन लकड़ी नज़र ब्रेसलेट',
   'Painted wooden beads in seven colours with a single eye.',
   'Light wooden beads painted in bright colours, finished with black glass and one blue evil eye. The lightest bracelet we make — children and teenagers wear it most, and it is the easiest one to stack with others.',
   (select id from cat where slug='colour'), null, null, 'LIGHTWEIGHT', 'i-bead-wood', 'Painted wood, glass eye',
   array['/products/rainbow-wood-evil-eye-1.jpg','/products/rainbow-wood-evil-eye-2.jpg'],
   false, 6),

  ('sunset-orange-evil-eye', 'Sunset Orange Evil Eye Bracelet', 'ऑरेंज नज़र ब्रेसलेट',
   'Warm orange and black, with one eye.',
   'Matte orange beads against black glass with a single evil eye. A warmer, more casual look than the blue designs — it goes with festival and everyday wear alike.',
   (select id from cat where slug='colour'), null, null, null, 'i-bead-wood', 'Glass beads',
   array['/products/sunset-orange-evil-eye-1.jpg'],
   false, 7),

  ('skull-mala-tassel', 'Skull Mala with Tassel', 'स्कल माला',
   'Double-strand black mala, antique gold skull, red tassel.',
   'A long double-strand mala of black beads with an antique gold-finish skull pendant and a red silk tassel. Worn long or doubled at the neck. Our boldest piece, and the one that gets picked for photoshoots.',
   (select id from cat where slug='mala'), null, null, 'STATEMENT', 'i-mala-skull', 'Glass beads, alloy pendant, silk tassel',
   array['/products/skull-mala-tassel-1.jpg','/products/skull-mala-tassel-2.jpg'],
   true, 8),

  ('couple-evil-eye-set', 'Couple Evil Eye Set', 'कपल नज़र सेट',
   'Two matching bracelets — one each.',
   'Two evil eye bracelets made as a pair, one slightly smaller than the other. Sold as a set in a single gift box, so it needs no extra wrapping.',
   (select id from cat where slug='sets'), null, null, 'GIFT SET', 'i-bead-pair', 'Glass evil eye beads',
   array['/products/couple-evil-eye-set-1.jpg'],
   false, 9)
on conflict (slug) do update
  set name_en = excluded.name_en, name_hi = excluded.name_hi, blurb = excluded.blurb,
      description = excluded.description, category_id = excluded.category_id,
      tag = excluded.tag, icon = excluded.icon, metal = excluded.metal,
      images = excluded.images, is_featured = excluded.is_featured, sort = excluded.sort;
      -- note: price and mrp are NOT overwritten on re-run, so rates you enter survive

-- ---------------------------------------------------------------
-- One size per product for now. When the client confirms the sizes they
-- actually stock, add rows here (label + price_delta) and the picker appears.
-- ---------------------------------------------------------------
insert into product_variants (product_id, label, price_delta, sort)
select p.id,
       case when c.slug = 'mala' then 'One size' else 'Free size (stretch)' end,
       0, 1
from products p
join categories c on c.id = p.category_id
where not exists (select 1 from product_variants v where v.product_id = p.id);
