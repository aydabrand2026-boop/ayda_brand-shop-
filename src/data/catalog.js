export const HERO_DATA = {
  backgroundImage: './images/hero.jpg',
  logoImage: './images/logo.png',
  brandName: 'ayda.brand',
  tagline: 'Elegant designs · Premium fabrics · Timeless style',
  ctaLabel: 'Discover Collection',
};

export const PROMO_BANNER = {
  image: './images/promo-autumn.jpg',
  title: 'Autumn Archive',
  subtitle: 'Curated seasonal essentials, up to 20% off.',
};

export const CATEGORIES = [
  {
    id: 'women',
    name: 'Women',
    image: './images/cat-women.jpg',
  },
  {
    id: 'men',
    name: 'Men',
    image: './images/cat-men.jpg',
  },
  {
    id: 'kids',
    name: 'Kids',
    image: './images/cat-kids.jpg',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    image: './images/cat-accessories.jpg',
  },
];

export const PRODUCTS = [
  {
    id: 'belted-wool-trench',
    sku: 'AYD-OW-014',
    section: 'best-sellers',
    categoryId: 'women',
    categoryLabel: 'Women · Outerwear',
    name: 'Belted Wool Trench',
    price: 18500,
    originalPrice: null,
    badge: { text: 'Best Seller', variant: 'neutral' },
    rating: 4.9,
    reviews: 128,
    image: './images/prod-trench.jpg',
    imagePosition: 'object-top',
    colors: [
      { name: 'Camel', hex: '#B8926A' },
      { name: 'Obsidian Black', hex: '#1A1A1A' },
      { name: 'Warm Cream', hex: '#E8E2D5' },
    ],
    extraColorsCount: 2,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description:
      'Architectural double-faced wool blend trench with a sculpted storm flap, tonal waist belt, and fluid below-the-knee drape.',
  },
  {
    id: 'merino-crewneck-knit',
    sku: 'AYD-KN-029',
    section: 'best-sellers',
    categoryId: 'women',
    categoryLabel: 'Women · Knitwear',
    name: 'Merino Crewneck Knit',
    price: 7200,
    originalPrice: 9000,
    badge: { text: '-20%', variant: 'accent' },
    rating: 4.8,
    reviews: 94,
    image: './images/prod-knit.jpg',
    imagePosition: 'object-top',
    colors: [
      { name: 'Terracotta', hex: '#C4562F' },
      { name: 'Warm Cream', hex: '#E8E2D5' },
      { name: 'Olive Moss', hex: '#4A5240' },
    ],
    extraColorsCount: 4,
    sizes: ['XS', 'S', 'M', 'L'],
    description:
      'Fine-gauge 100% extra-fine merino wool sweater with ribbed cuffs and a relaxed editorial shoulder line.',
  },
  {
    id: 'structured-wool-overshirt',
    sku: 'AYD-JK-108',
    section: 'best-sellers',
    categoryId: 'men',
    categoryLabel: 'Men · Jackets',
    name: 'Structured Wool Overshirt',
    price: 12400,
    originalPrice: null,
    badge: { text: 'New', variant: 'neutral' },
    rating: 4.7,
    reviews: 63,
    image: './images/prod-overshirt.jpg',
    imagePosition: 'object-top',
    colors: [
      { name: 'Obsidian Black', hex: '#1A1A1A' },
      { name: 'Olive Moss', hex: '#4A5240' },
    ],
    extraColorsCount: 0,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Tailored heavyweight brushed wool overshirt featuring concealed horn buttons and twin chest patch pockets.',
  },
  {
    id: 'relaxed-linen-blazer',
    sku: 'AYD-TL-041',
    section: 'best-sellers',
    categoryId: 'women',
    categoryLabel: 'Women · Tailoring',
    name: 'Relaxed Linen Blazer',
    price: 13500,
    originalPrice: 15900,
    badge: { text: '-15%', variant: 'accent' },
    rating: 4.9,
    reviews: 81,
    image: './images/prod-blazer.jpg',
    imagePosition: 'object-top',
    colors: [
      { name: 'Warm Cream', hex: '#E8E2D5' },
      { name: 'Obsidian Black', hex: '#1A1A1A' },
      { name: 'Camel', hex: '#B8926A' },
    ],
    extraColorsCount: 3,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description:
      'Single-breasted European linen blazer with soft shoulder padding, breathable viscose lining, and clean welt pockets.',
  },
  {
    id: 'tailored-midi-dress',
    sku: 'AYD-DR-205',
    section: 'new-arrivals',
    categoryId: 'women',
    categoryLabel: 'Women · Dresses',
    name: 'Tailored Midi Dress',
    price: 11200,
    originalPrice: null,
    badge: { text: 'New', variant: 'neutral' },
    rating: 5.0,
    reviews: 42,
    image: './images/prod-midi-dress.jpg',
    imagePosition: 'object-top',
    colors: [
      { name: 'Obsidian Black', hex: '#1A1A1A' },
      { name: 'Warm Cream', hex: '#E8E2D5' },
      { name: 'Camel', hex: '#B8926A' },
    ],
    extraColorsCount: 2,
    sizes: ['XS', 'S', 'M', 'L'],
    description:
      'Sculpted A-line midi dress with subtle waist darts, crisp boat neckline, and concealed back zip closure.',
  },
  {
    id: 'draped-silk-blouse',
    sku: 'AYD-TP-212',
    section: 'new-arrivals',
    categoryId: 'women',
    categoryLabel: 'Women · Tops',
    name: 'Draped Silk Blouse',
    price: 8600,
    originalPrice: null,
    badge: { text: 'New', variant: 'neutral' },
    rating: 4.8,
    reviews: 57,
    image: './images/prod-silk-blouse.jpg',
    imagePosition: 'object-top',
    colors: [
      { name: 'Warm Cream', hex: '#E8E2D5' },
      { name: 'Obsidian Black', hex: '#1A1A1A' },
    ],
    extraColorsCount: 0,
    sizes: ['XS', 'S', 'M', 'L'],
    description:
      'Luminous mulberry silk satin blouse featuring an asymmetric cowl neckline and French-seamed cuffs.',
  },
  {
    id: 'contrast-piped-kaftan',
    sku: 'AYD-MD-301',
    section: 'new-arrivals',
    categoryId: 'women',
    categoryLabel: 'Women · Modest Edit',
    name: 'Contrast Piped Kaftan',
    price: 15800,
    originalPrice: null,
    badge: { text: 'New', variant: 'neutral' },
    rating: 4.9,
    reviews: 73,
    image: './images/prod-kaftan.jpg',
    imagePosition: 'object-top',
    colors: [
      { name: 'Obsidian Black', hex: '#1A1A1A' },
      { name: 'Warm Cream', hex: '#E8E2D5' },
      { name: 'Olive Moss', hex: '#4A5240' },
    ],
    extraColorsCount: 4,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Floor-sweeping modest kaftan crafted from breathable crepe with artisan contrast piping along the placket and sleeves.',
  },
  {
    id: 'everyday-leather-tote',
    sku: 'AYD-AC-409',
    section: 'new-arrivals',
    categoryId: 'accessories',
    categoryLabel: 'Accessories · Bags',
    name: 'Everyday Leather Tote',
    price: 19500,
    originalPrice: null,
    badge: { text: 'New', variant: 'neutral' },
    rating: 4.9,
    reviews: 112,
    image: './images/cat-accessories.jpg',
    imagePosition: 'object-center',
    colors: [
      { name: 'Camel', hex: '#B8926A' },
      { name: 'Obsidian Black', hex: '#1A1A1A' },
      { name: 'Warm Cream', hex: '#E8E2D5' },
    ],
    extraColorsCount: 1,
    sizes: ['One Size'],
    description:
      'Full-grain vegetable-tanned leather tote with suede-lined interior, laptop sleeve, and magnetic top tab.',
  },
];

export const TRUST_FEATURES = [
  {
    icon: 'local_shipping',
    title: 'Free Express Shipping',
    description: 'Complimentary delivery on orders over 10,000 DA',
  },
  {
    icon: 'autorenew',
    title: 'Easy 30-Day Returns',
    description: 'Hassle-free pickup and instant exchange',
  },
  {
    icon: 'verified_user',
    title: 'Secure Payment',
    description: 'Encrypted checkout, CIB / Edahabia & Cash on Delivery',
  },
];

export const ALGERIA_WILAYAS = [
  '16 - Alger',
  '31 - Oran',
  '25 - Constantine',
  '19 - Sétif',
  '23 - Annaba',
  '09 - Blida',
  '06 - Béjaïa',
  '15 - Tizi Ouzou',
  '13 - Tlemcen',
  '05 - Batna',
];

export function formatPriceDA(amount) {
  return `${amount.toLocaleString('en-US')} DA`;
}
