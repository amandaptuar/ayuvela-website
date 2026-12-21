export const BRAND_INFO = {
  name: "Ayuvela Ayurveda",
  tagline: "Back to Nature, Back to You.",
  subTagline: "Bringing the Wisdom of Ayurveda into Modern Living.",
  phone: "+91 8630802632",
  secondaryPhone: "+91 8755141790",
  whatsappNumber: "918755141790",
  secondaryWhatsappNumber: "918630802632",
  email: "Ayuvelaayurveda468@gmail.com",
  website: "https://www.ayuvelaayurveda.com/",
  address: "Ayuvela Ayurveda, Kosi Kalan, Near Maruti Agency, Mathura, Uttar Pradesh – 281403, India",
  hours: "Online Enquiries & Orders: 24/7",
  supportHours: "Mon – Sat, 9:30 AM – 7:00 PM IST",
};

export const STORE_VIDEOS = [
  {
    id: "vid-0358",
    src: "/videos/IMG_0358.MP4",
    title: "Ayuvela Ayurveda — Pure Herbal Formulations",
    caption: "Bringing traditional Ayurveda into everyday wellness.",
  },
  {
    id: "vid-0359",
    src: "/videos/IMG_0359.MP4",
    title: "Daily Superfoods & Herbal Nutrition",
    caption: "Moringa, Spirulina, Wheatgrass & Sea Buckthorn capsules.",
  },
  {
    id: "vid-0360",
    src: "/videos/IMG_0360.MP4",
    title: "Ayurvedic Oral Care Routine",
    caption: "Traditional Dant Manjan & Herbal Mouth Wash care.",
  },
  {
    id: "vid-0361",
    src: "/videos/IMG_0361.MP4",
    title: "Crafted with Honest Ingredients",
    caption: "Transparent labels and mindful quality in every pack.",
  },
];

export const FEATURED_REVIEWS = [
  {
    id: "rev-dant-manjan",
    productSlug: "ayuvela-ayurvedic-dant-manjan",
    productName: "Ayuvela Ayurvedic Dant Manjan",
    image: "/images/products/dant-manjan-main.jpg",
    rating: 5,
    reviewerName: "Rajesh Sharma",
    city: "Mathura, UP",
    title: "Stronger Gums & Fresh Morning Routine",
    comment:
      "Using the 50g Ayurvedic Dant Manjan every morning has made my gums feel noticeably stronger and leaves a clean clove-mint freshness.",
  },
  {
    id: "rev-moringa",
    productSlug: "ayuvela-moringa-capsule",
    productName: "Ayuvela Moringa Capsule (300mg)",
    image: "/images/products/moringa-main.jpg",
    rating: 5,
    reviewerName: "Priya Verma",
    city: "Delhi NCR",
    title: "Great Daily Energy Boost",
    comment:
      "Easy-to-take capsules with clean ingredients. I feel much more energetic through busy workdays without any heaviness.",
  },
  {
    id: "rev-mouthwash",
    productSlug: "ayuvela-herbal-mouth-wash",
    productName: "Ayuvela Herbal Mouth Wash (100ml)",
    image: "/images/products/mouthwash-main.jpg",
    rating: 5,
    reviewerName: "Amit Gupta",
    city: "Agra, UP",
    title: "Gentle, Alcohol-Free & Refreshing",
    comment:
      "No harsh chemical burn like regular mouthwashes. The neem, clove, and mint blend soothes gums and keeps breath fresh for hours.",
  },
];

export const CATALOG_CATEGORIES = [
  {
    id: "superfoods",
    slug: "superfoods",
    name: "Ayurvedic Superfoods",
    description: "Pure plant-based herbal capsules for daily multivitamin support, immunity, energy & gentle detox.",
    image: "/images/products/moringa-main.jpg",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "oral-care",
    slug: "oral-care",
    name: "Ayurvedic Oral Care",
    description: "Traditional herbal formulations for strong gums, white teeth, fresh breath & plaque protection.",
    image: "/images/products/dant-manjan-main.jpg",
    sortOrder: 2,
    isActive: true,
  },
];

export const CATALOG_PRODUCTS = [
  {
    id: "ayuvela-ayurvedic-dant-manjan",
    slug: "ayuvela-ayurvedic-dant-manjan",
    name: "Ayuvela Ayurvedic Dant Manjan",
    category: "oral-care",
    categoryLabel: "Ayurvedic Oral Care",
    badge: "30g & 50g • Herbal Tooth Powder",
    rating: 0,
    reviewsCount: 0,
    shortDesc:
      "Traditional herbal tooth & gum powder crafted with Clove, Neem, Rock Salt, Mint, Babool, Pippali & Black Pepper for naturally white teeth, strong gums, reduced plaque, and lasting fresh breath.",
    ingredients: [
      "Clove & Neem (Fights bacteria & reduces toothache)",
      "Rock Salt & Mint (Whitens teeth naturally & freshens breath)",
      "Babool & Pippali (Strengthens gums & prevents bleeding)",
      "Black Pepper (Supports overall oral hygiene)",
    ],
    benefits: [
      "Whitens Teeth Naturally: Gently polishes away surface stains",
      "Strengthens Gums: Helps prevent gum sensitivity and bleeding",
      "Freshens Breath: Mint and clove keep mouth fresh longer",
      "Reduces Plaque: Herbal antimicrobial care for teeth and gums",
    ],
    usage:
      "Step 1 (Dip & Apply): Dip a clean finger or dry toothbrush into the powder and massage gently onto teeth and gums for 2–3 minutes.\nStep 2 (Rinse Thoroughly): Rinse your mouth completely with water so no residue remains.\nStep 3 (Daily Care): Use daily for white teeth and strong gums.",
    variants: [
      { label: "30 g Pack", price: 49, mrp: 60, image: "/images/products/dant-manjan-main.jpg" },
      { label: "50 g Pack", price: 70, mrp: 80, image: "/images/products/dant-manjan-main.jpg" },
    ],
    image: "/images/products/dant-manjan-main.jpg",
    gallery: [
      { label: "Pack (30g / 50g)", src: "/images/products/dant-manjan-main.jpg" },
      { label: "Key Benefits", src: "/images/products/dant-manjan-benefits.jpg" },
      { label: "Ingredients", src: "/images/products/dant-manjan-ingredients.jpg" },
      { label: "Directions for Use", src: "/images/products/dant-manjan-usage.jpg" },
    ],
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "ayuvela-herbal-mouth-wash",
    slug: "ayuvela-herbal-mouth-wash",
    name: "Ayuvela Herbal Mouth Wash (100ml)",
    category: "oral-care",
    categoryLabel: "Ayurvedic Oral Care",
    badge: "100ml • Alcohol Free",
    rating: 0,
    reviewsCount: 0,
    shortDesc:
      "Refreshing 100ml herbal oral rinse formulated with Neem, Clove & Mint to help reduce gingivitis, stop bleeding gums, fight oral bacteria & plaque, and deliver a cool burst of fresh breath.",
    ingredients: [
      "Neem (Antibacterial protection to fight plaque)",
      "Clove (Soothing, cooling gum & tooth relief)",
      "Mint (Freshens breath with a cool herbal burst)",
    ],
    benefits: [
      "Helps Reduce Gingivitis: Soothes irritated, swollen gums",
      "Stops Bleeding Gums: Supports healthier, firmer gum tissue",
      "Protects & Removes Plaque: Fights oral bacteria for cleaner teeth",
      "Cool Fresh Breath: Alcohol-free mint & clove freshness",
    ],
    usage:
      "Step 1 (Measure & Pour): Measure one capful and pour into your mouth.\nStep 2 (Swish & Gargle): Swish the liquid vigorously around teeth and gums and gargle for 30 seconds.\nStep 3 (Spit & Refresh): Spit it out completely — do not swallow.",
    variants: [{ label: "100 ml Bottle", price: 79, mrp: 130, image: "/images/products/mouthwash-main.jpg" }],
    image: "/images/products/mouthwash-main.jpg",
    gallery: [
      { label: "Bottle (100ml)", src: "/images/products/mouthwash-main.jpg" },
      { label: "Key Benefits", src: "/images/products/mouthwash-benefits.jpg" },
      { label: "Ingredients", src: "/images/products/mouthwash-ingredients.jpg" },
      { label: "Directions for Use", src: "/images/products/mouthwash-usage.jpg" },
    ],
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "ayuvela-moringa-capsule",
    slug: "ayuvela-moringa-capsule",
    name: "Ayuvela Moringa Capsule (300mg)",
    category: "superfoods",
    categoryLabel: "Ayurvedic Superfoods",
    badge: "300mg • 30 & 60 Capsules",
    rating: 0,
    reviewsCount: 0,
    shortDesc:
      "Ayurvedic boost of natural multivitamins crafted with Moringa Oleifera Extract (300mg), Spinach Extract, Carrot Extract & Ginger Extract to support daily energy, immunity, vision, and digestion.",
    ingredients: [
      "Moringa Oleifera Extract Base (300mg)",
      "Spinach Extract (Natural Iron & Vitamin A)",
      "Carrot Extract (Vision & Immunity Support)",
      "Ginger Extract (Digestion & Absorption)",
    ],
    benefits: [
      "Natural Nutrient Boost: Rich in vitamins, minerals & essential amino acids",
      "Antioxidant Defense: Helps protect cells from oxidative stress",
      "Enhanced Energy Levels: Supports vitality, combats fatigue & boosts metabolism",
      "Healthy Digestion & Immunity: Spinach, carrot & ginger aid absorption and everyday wellness",
    ],
    usage:
      "Step 1: Take 1–2 capsules daily with water.\nStep 2: Take preferably with meals for enhanced absorption.\nStep 3: Consult a healthcare professional if you have underlying conditions or are pregnant.",
    variants: [
      { label: "30 Capsules (300mg)", price: 169, mrp: 299, image: "/images/products/moringa-main.jpg" },
      { label: "60 Capsules (300mg)", price: 249, mrp: 499, image: "/images/products/moringa-main.jpg" },
    ],
    image: "/images/products/moringa-main.jpg",
    gallery: [
      { label: "Bottle (30 / 60 Caps)", src: "/images/products/moringa-main.jpg" },
      { label: "Key Benefits", src: "/images/products/moringa-benefits.jpg" },
      { label: "Ingredients", src: "/images/products/moringa-ingredients.jpg" },
      { label: "Directions for Use", src: "/images/products/moringa-usage.jpg" },
    ],
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "ayuvela-spirulina-capsule",
    slug: "ayuvela-spirulina-capsule",
    name: "Ayuvela Spirulina Capsule (500mg)",
    category: "superfoods",
    categoryLabel: "Ayurvedic Superfoods",
    badge: "500mg • 30 & 60 Capsules",
    rating: 0,
    reviewsCount: 0,
    shortDesc:
      "Vegetarian 500mg Spirulina herbal dietary supplement rich in Phycocyanin, Beta-Carotene & Vitamin A, plant protein, and gentle iron to help increase energy levels, boost immunity, and support daily recovery.",
    ingredients: [
      "Pure Spirulina (500mg Vegetarian Capsule)",
      "Antioxidant Phycocyanin (Cellular Defense)",
      "Beta-Carotene & Vitamin A (Eye & Skin Support)",
      "High-Quality Plant Protein",
      "Gentle Iron & Vital Minerals",
    ],
    benefits: [
      "Increases Energy Levels: Helps sustain daily energy and vitality",
      "Boosts Natural Immunity: Supports immune resilience & cellular protection",
      "Supports Eye & Blood Health: Natural Beta-Carotene, Vitamin A & gentle iron",
      "Plant Protein Recovery: High-quality vegetarian protein for daily body recovery",
    ],
    usage:
      "Step 1: Consume 1–2 vegetarian capsules daily.\nStep 2: Drink with a full glass of water for optimal hydration and absorption.\nStep 3: Preferably take 30 minutes before meals and maintain a consistent daily routine.",
    variants: [
      { label: "30 Capsules (500mg)", price: 169, mrp: 299, image: "/images/products/spirulina-30-main.jpg" },
      { label: "60 Capsules (500mg)", price: 249, mrp: 499, image: "/images/products/spirulina-60-main.jpg" },
    ],
    image: "/images/products/spirulina-30-main.jpg",
    gallery: [
      { label: "30 Capsules Bottle", src: "/images/products/spirulina-30-main.jpg" },
      { label: "60 Capsules Bottle", src: "/images/products/spirulina-60-main.jpg" },
      { label: "Ingredients (30s)", src: "/images/products/spirulina-30-ingredients.jpg" },
      { label: "Ingredients (60s)", src: "/images/products/spirulina-60-ingredients.jpg" },
      { label: "Directions for Use (30s)", src: "/images/products/spirulina-30-usage.jpg" },
      { label: "Directions for Use (60s)", src: "/images/products/spirulina-60-usage.jpg" },
    ],
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "ayuvela-wheatgrass-capsule",
    slug: "ayuvela-wheatgrass-capsule",
    name: "Ayuvela Wheatgrass Capsule (500mg)",
    category: "superfoods",
    categoryLabel: "Ayurvedic Superfoods",
    badge: "500mg • 30 & 60 Capsules",
    rating: 0,
    reviewsCount: 0,
    shortDesc:
      "Natural detoxifier made from Wheat Grass Leaves (500mg), rich in Chlorophyll, vitamins, active enzymes, and complete plant proteins to support gentle cleansing, daily energy, digestion, and immunity.",
    ingredients: [
      "Wheatgrass Leaf Extract (500mg)",
      "Natural Chlorophyll & Vitamins",
      "Active Enzymes (Nutrient Absorption)",
      "Complete Plant Proteins & Amino Acids",
    ],
    benefits: [
      "Supports Natural Body Detoxification: Gently cleanses and enriches the blood",
      "Enhances Daily Energy & Vitality: Natural green nutrition without harsh stimulants",
      "Boosts Wellness & Immune Support: Rich in antioxidants and chlorophyll",
      "Supports Gentle Digestion: Active enzymes aid smooth everyday digestion",
    ],
    usage:
      "Step 1: Consume 1–2 capsules daily or as directed by a healthcare professional.\nStep 2: Take with a full glass of water, preferably before or after a meal.\nStep 3: Store in a cool, dry place away from direct sunlight and out of reach of children.",
    variants: [
      { label: "30 Capsules (500mg)", price: 169, mrp: 299, image: "/images/products/wheatgrass-30-main.jpg" },
      { label: "60 Capsules (500mg)", price: 249, mrp: 499, image: "/images/products/wheatgrass-60-main.jpg" },
    ],
    image: "/images/products/wheatgrass-60-main.jpg",
    gallery: [
      { label: "60 Capsules Bottle", src: "/images/products/wheatgrass-60-main.jpg" },
      { label: "30 Capsules Bottle", src: "/images/products/wheatgrass-30-main.jpg" },
      { label: "Key Benefits", src: "/images/products/wheatgrass-60-benefits.jpg" },
      { label: "Ingredients", src: "/images/products/wheatgrass-60-ingredients.jpg" },
      { label: "Directions for Use", src: "/images/products/wheatgrass-60-usage.jpg" },
    ],
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "ayuvela-sea-buckthorn-capsule",
    slug: "ayuvela-sea-buckthorn-capsule",
    name: "Ayuvela Sea Buckthorn Capsule (500mg)",
    category: "superfoods",
    categoryLabel: "Ayurvedic Superfoods",
    badge: "500mg • 30 Capsules",
    rating: 0,
    reviewsCount: 0,
    shortDesc:
      "Natural source of vitamins, essential fatty acids, and antioxidants packed into 500mg herbal Sea Buckthorn capsules to support gut health, immunity, antioxidant defense, cardiovascular and cognitive wellness.",
    ingredients: [
      "Sea Buckthorn Berry Extract (500mg)",
      "Natural Vitamins & Antioxidants",
      "Essential Omega Fatty Acids",
    ],
    benefits: [
      "Powerful Antioxidant Boost: Helps defend cells against daily oxidative stress",
      "Supports Gut Health & Immunity: Nourishes digestive balance and natural defenses",
      "Cardiovascular & Cognitive Support: Rich in plant fatty acids and phytonutrients",
    ],
    usage:
      "Step 1: Take 1 capsule daily with a glass of water.\nStep 2: Take with food / meals for better absorption.\nStep 3: Follow a consistent daily schedule; consult your physician before starting a new regimen.",
    variants: [{ label: "30 Capsules (500mg)", price: 249, mrp: 499, image: "/images/products/seabuckthorn-main.jpg" }],
    image: "/images/products/seabuckthorn-main.jpg",
    gallery: [
      { label: "Bottle (30 Capsules)", src: "/images/products/seabuckthorn-main.jpg" },
      { label: "Benefits", src: "/images/products/seabuckthorn-benefits.jpg" },
      { label: "Key Actions & Support", src: "/images/products/seabuckthorn-ingredients.jpg" },
      { label: "Directions for Use", src: "/images/products/seabuckthorn-usage.jpg" },
    ],
    isActive: true,
    sortOrder: 6,
  },
];
