-- ============================================================================
-- AYUVELA AYURVEDA — VERIFIED 6-PRODUCT CATALOG SEED (OFFICIAL PRICE LIST)
-- Paste into Supabase Dashboard -> SQL Editor -> Run (safe to re-run)
-- ============================================================================

insert into public.categories (slug, name, description, image, sort_order, is_active)
values
  (
    'superfoods',
    'Ayurvedic Superfoods',
    'Pure plant-based herbal capsules for daily multivitamin support, immunity, energy & gentle detox.',
    '/images/products/moringa-main.jpg',
    1,
    true
  ),
  (
    'oral-care',
    'Ayurvedic Oral Care',
    'Traditional herbal formulations for strong gums, white teeth, fresh breath & plaque protection.',
    '/images/products/dant-manjan-main.jpg',
    2,
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image = excluded.image,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

insert into public.products (
  slug, name, category_id, category, category_label, badge,
  short_desc, ingredients, benefits, usage, variants, image, gallery, is_active, sort_order
)
values
  (
    'ayuvela-ayurvedic-dant-manjan',
    'Ayuvela Ayurvedic Dant Manjan',
    (select id from public.categories where slug = 'oral-care' limit 1),
    'oral-care',
    'Ayurvedic Oral Care',
    '30g & 50g • Herbal Tooth Powder',
    'Traditional herbal tooth & gum powder crafted with Clove, Neem, Rock Salt, Mint, Babool, Pippali & Black Pepper for naturally white teeth, strong gums, reduced plaque, and lasting fresh breath.',
    '["Clove & Neem (Fights bacteria & reduces toothache)", "Rock Salt & Mint (Whitens teeth naturally & freshens breath)", "Babool & Pippali (Strengthens gums & prevents bleeding)", "Black Pepper (Supports overall oral hygiene)"]'::jsonb,
    '["Whitens Teeth Naturally: Gently polishes away surface stains", "Strengthens Gums: Helps prevent gum sensitivity and bleeding", "Freshens Breath: Mint and clove keep mouth fresh longer", "Reduces Plaque: Herbal antimicrobial care for teeth and gums"]'::jsonb,
    E'Step 1 (Dip & Apply): Dip a clean finger or dry toothbrush into the powder and massage gently onto teeth and gums for 2–3 minutes.\nStep 2 (Rinse Thoroughly): Rinse your mouth completely with water so no residue remains.\nStep 3 (Daily Care): Use daily for white teeth and strong gums.',
    '[{"label": "30 g Pack", "price": 49, "mrp": 60, "image": "/images/products/dant-manjan-main.jpg"}, {"label": "50 g Pack", "price": 70, "mrp": 80, "image": "/images/products/dant-manjan-main.jpg"}]'::jsonb,
    '/images/products/dant-manjan-main.jpg',
    '[{"label": "Pack (30g / 50g)", "src": "/images/products/dant-manjan-main.jpg"}, {"label": "Key Benefits", "src": "/images/products/dant-manjan-benefits.jpg"}, {"label": "Ingredients", "src": "/images/products/dant-manjan-ingredients.jpg"}, {"label": "Directions for Use", "src": "/images/products/dant-manjan-usage.jpg"}]'::jsonb,
    true,
    1
  ),
  (
    'ayuvela-herbal-mouth-wash',
    'Ayuvela Herbal Mouth Wash (100ml)',
    (select id from public.categories where slug = 'oral-care' limit 1),
    'oral-care',
    'Ayurvedic Oral Care',
    '100ml • Alcohol Free',
    'Refreshing 100ml herbal oral rinse formulated with Neem, Clove & Mint to help reduce gingivitis, stop bleeding gums, fight oral bacteria & plaque, and deliver a cool burst of fresh breath.',
    '["Neem (Antibacterial protection to fight plaque)", "Clove (Soothing, cooling gum & tooth relief)", "Mint (Freshens breath with a cool herbal burst)"]'::jsonb,
    '["Helps Reduce Gingivitis: Soothes irritated, swollen gums", "Stops Bleeding Gums: Supports healthier, firmer gum tissue", "Protects & Removes Plaque: Fights oral bacteria for cleaner teeth", "Cool Fresh Breath: Alcohol-free mint & clove freshness"]'::jsonb,
    E'Step 1 (Measure & Pour): Measure one capful and pour into your mouth.\nStep 2 (Swish & Gargle): Swish the liquid vigorously around teeth and gums and gargle for 30 seconds.\nStep 3 (Spit & Refresh): Spit it out completely — do not swallow.',
    '[{"label": "100 ml Bottle", "price": 79, "mrp": 130, "image": "/images/products/mouthwash-main.jpg"}]'::jsonb,
    '/images/products/mouthwash-main.jpg',
    '[{"label": "Bottle (100ml)", "src": "/images/products/mouthwash-main.jpg"}, {"label": "Key Benefits", "src": "/images/products/mouthwash-benefits.jpg"}, {"label": "Ingredients", "src": "/images/products/mouthwash-ingredients.jpg"}, {"label": "Directions for Use", "src": "/images/products/mouthwash-usage.jpg"}]'::jsonb,
    true,
    2
  ),
  (
    'ayuvela-moringa-capsule',
    'Ayuvela Moringa Capsule (300mg)',
    (select id from public.categories where slug = 'superfoods' limit 1),
    'superfoods',
    'Ayurvedic Superfoods',
    '300mg • 30 & 60 Capsules',
    'Ayurvedic boost of natural multivitamins crafted with Moringa Oleifera Extract (300mg), Spinach Extract, Carrot Extract & Ginger Extract to support daily energy, immunity, vision, and digestion.',
    '["Moringa Oleifera Extract Base (300mg)", "Spinach Extract (Natural Iron & Vitamin A)", "Carrot Extract (Vision & Immunity Support)", "Ginger Extract (Digestion & Absorption)"]'::jsonb,
    '["Natural Nutrient Boost: Rich in vitamins, minerals & essential amino acids", "Antioxidant Defense: Helps protect cells from oxidative stress", "Enhanced Energy Levels: Supports vitality, combats fatigue & boosts metabolism", "Healthy Digestion & Immunity: Spinach, carrot & ginger aid absorption and everyday wellness"]'::jsonb,
    E'Step 1: Take 1–2 capsules daily with water.\nStep 2: Take preferably with meals for enhanced absorption.\nStep 3: Consult a healthcare professional if you have underlying conditions or are pregnant.',
    '[{"label": "30 Capsules (300mg)", "price": 169, "mrp": 299, "image": "/images/products/moringa-main.jpg"}, {"label": "60 Capsules (300mg)", "price": 249, "mrp": 499, "image": "/images/products/moringa-main.jpg"}]'::jsonb,
    '/images/products/moringa-main.jpg',
    '[{"label": "Bottle (30 / 60 Caps)", "src": "/images/products/moringa-main.jpg"}, {"label": "Key Benefits", "src": "/images/products/moringa-benefits.jpg"}, {"label": "Ingredients", "src": "/images/products/moringa-ingredients.jpg"}, {"label": "Directions for Use", "src": "/images/products/moringa-usage.jpg"}]'::jsonb,
    true,
    3
  ),
  (
    'ayuvela-spirulina-capsule',
    'Ayuvela Spirulina Capsule (500mg)',
    (select id from public.categories where slug = 'superfoods' limit 1),
    'superfoods',
    'Ayurvedic Superfoods',
    '500mg • 30 & 60 Capsules',
    'Vegetarian 500mg Spirulina herbal dietary supplement rich in Phycocyanin, Beta-Carotene & Vitamin A, plant protein, and gentle iron to help increase energy levels, boost immunity, and support daily recovery.',
    '["Pure Spirulina (500mg Vegetarian Capsule)", "Antioxidant Phycocyanin (Cellular Defense)", "Beta-Carotene & Vitamin A (Eye & Skin Support)", "High-Quality Plant Protein", "Gentle Iron & Vital Minerals"]'::jsonb,
    '["Increases Energy Levels: Helps sustain daily energy and vitality", "Boosts Natural Immunity: Supports immune resilience & cellular protection", "Supports Eye & Blood Health: Natural Beta-Carotene, Vitamin A & gentle iron", "Plant Protein Recovery: High-quality vegetarian protein for daily body recovery"]'::jsonb,
    E'Step 1: Consume 1–2 vegetarian capsules daily.\nStep 2: Drink with a full glass of water for optimal hydration and absorption.\nStep 3: Preferably take 30 minutes before meals and maintain a consistent daily routine.',
    '[{"label": "30 Capsules (500mg)", "price": 169, "mrp": 299, "image": "/images/products/spirulina-30-main.jpg"}, {"label": "60 Capsules (500mg)", "price": 249, "mrp": 499, "image": "/images/products/spirulina-60-main.jpg"}]'::jsonb,
    '/images/products/spirulina-30-main.jpg',
    '[{"label": "30 Capsules Bottle", "src": "/images/products/spirulina-30-main.jpg"}, {"label": "60 Capsules Bottle", "src": "/images/products/spirulina-60-main.jpg"}, {"label": "Ingredients (30s)", "src": "/images/products/spirulina-30-ingredients.jpg"}, {"label": "Ingredients (60s)", "src": "/images/products/spirulina-60-ingredients.jpg"}, {"label": "Directions for Use (30s)", "src": "/images/products/spirulina-30-usage.jpg"}, {"label": "Directions for Use (60s)", "src": "/images/products/spirulina-60-usage.jpg"}]'::jsonb,
    true,
    4
  ),
  (
    'ayuvela-wheatgrass-capsule',
    'Ayuvela Wheatgrass Capsule (500mg)',
    (select id from public.categories where slug = 'superfoods' limit 1),
    'superfoods',
    'Ayurvedic Superfoods',
    '500mg • 30 & 60 Capsules',
    'Natural detoxifier made from Wheat Grass Leaves (500mg), rich in Chlorophyll, vitamins, active enzymes, and complete plant proteins to support gentle cleansing, daily energy, digestion, and immunity.',
    '["Wheatgrass Leaf Extract (500mg)", "Natural Chlorophyll & Vitamins", "Active Enzymes (Nutrient Absorption)", "Complete Plant Proteins & Amino Acids"]'::jsonb,
    '["Supports Natural Body Detoxification: Gently cleanses and enriches the blood", "Enhances Daily Energy & Vitality: Natural green nutrition without harsh stimulants", "Boosts Wellness & Immune Support: Rich in antioxidants and chlorophyll", "Supports Gentle Digestion: Active enzymes aid smooth everyday digestion"]'::jsonb,
    E'Step 1: Consume 1–2 capsules daily or as directed by a healthcare professional.\nStep 2: Take with a full glass of water, preferably before or after a meal.\nStep 3: Store in a cool, dry place away from direct sunlight and out of reach of children.',
    '[{"label": "30 Capsules (500mg)", "price": 169, "mrp": 299, "image": "/images/products/wheatgrass-30-main.jpg"}, {"label": "60 Capsules (500mg)", "price": 249, "mrp": 499, "image": "/images/products/wheatgrass-60-main.jpg"}]'::jsonb,
    '/images/products/wheatgrass-60-main.jpg',
    '[{"label": "60 Capsules Bottle", "src": "/images/products/wheatgrass-60-main.jpg"}, {"label": "30 Capsules Bottle", "src": "/images/products/wheatgrass-30-main.jpg"}, {"label": "Key Benefits", "src": "/images/products/wheatgrass-60-benefits.jpg"}, {"label": "Ingredients", "src": "/images/products/wheatgrass-60-ingredients.jpg"}, {"label": "Directions for Use", "src": "/images/products/wheatgrass-60-usage.jpg"}]'::jsonb,
    true,
    5
  ),
  (
    'ayuvela-sea-buckthorn-capsule',
    'Ayuvela Sea Buckthorn Capsule (500mg)',
    (select id from public.categories where slug = 'superfoods' limit 1),
    'superfoods',
    'Ayurvedic Superfoods',
    '500mg • 30 Capsules',
    'Natural source of vitamins, essential fatty acids, and antioxidants packed into 500mg herbal Sea Buckthorn capsules to support gut health, immunity, antioxidant defense, cardiovascular and cognitive wellness.',
    '["Sea Buckthorn Berry Extract (500mg)", "Natural Vitamins & Antioxidants", "Essential Omega Fatty Acids"]'::jsonb,
    '["Powerful Antioxidant Boost: Helps defend cells against daily oxidative stress", "Supports Gut Health & Immunity: Nourishes digestive balance and natural defenses", "Cardiovascular & Cognitive Support: Rich in plant fatty acids and phytonutrients"]'::jsonb,
    E'Step 1: Take 1 capsule daily with a glass of water.\nStep 2: Take with food / meals for better absorption.\nStep 3: Follow a consistent daily schedule; consult your physician before starting a new regimen.',
    '[{"label": "30 Capsules (500mg)", "price": 249, "mrp": 499, "image": "/images/products/seabuckthorn-main.jpg"}]'::jsonb,
    '/images/products/seabuckthorn-main.jpg',
    '[{"label": "Bottle (30 Capsules)", "src": "/images/products/seabuckthorn-main.jpg"}, {"label": "Benefits", "src": "/images/products/seabuckthorn-benefits.jpg"}, {"label": "Key Actions & Support", "src": "/images/products/seabuckthorn-ingredients.jpg"}, {"label": "Directions for Use", "src": "/images/products/seabuckthorn-usage.jpg"}]'::jsonb,
    true,
    6
  )
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  category = excluded.category,
  category_label = excluded.category_label,
  badge = excluded.badge,
  short_desc = excluded.short_desc,
  ingredients = excluded.ingredients,
  benefits = excluded.benefits,
  usage = excluded.usage,
  variants = excluded.variants,
  image = excluded.image,
  gallery = excluded.gallery,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;
