import type { Product, Variant } from './schema';

type SeedProduct = Omit<Product, 'createdAt' | 'compareAtPrice' | 'latinName' | 'light' | 'care' | 'featured' | 'tags' | 'petSafe'> &
  Partial<Pick<Product, 'compareAtPrice' | 'latinName' | 'light' | 'care' | 'featured' | 'tags' | 'petSafe'>> & {
    variants: Omit<Variant, 'productSlug'>[];
  };

const plantSizes = (code: string, stock: [number, number, number], deltas: [number, number] = [18, 42]) => [
  { sku: `${code}-S`, label: 'Small · 12 cm pot', priceDelta: 0, stock: stock[0] },
  { sku: `${code}-M`, label: 'Medium · 17 cm pot', priceDelta: deltas[0], stock: stock[1] },
  { sku: `${code}-L`, label: 'Large · 24 cm pot', priceDelta: deltas[1], stock: stock[2] },
];

const C = {
  sage: '#e8efe6',
  sand: '#f3ece2',
  blush: '#f6e7e3',
  mist: '#e5ecef',
  clay: '#efe4da',
  cream: '#f6f2e8',
};

export const PLANTS = 'Indoor plants';
export const SUCCULENTS = 'Succulents & cacti';
export const POTS = 'Pots & planters';
export const CARE = 'Plant care';
export const CATEGORIES = [PLANTS, SUCCULENTS, POTS, CARE] as const;

export const CATALOG: SeedProduct[] = [
  {
    slug: 'monstera-deliciosa', name: 'Monstera Deliciosa', latinName: 'Monstera deliciosa', category: PLANTS,
    description: 'The iconic split-leaf plant. Fast-growing, forgiving and instantly makes a room feel like a jungle. Give it bright, indirect light and water when the top few centimetres of soil are dry.',
    price: 39, light: 'medium', care: 'easy', petSafe: false, rating: 4.8, reviewCount: 412, featured: true,
    tags: ['statement', 'tropical', 'fast growing'], art: { kind: 'monstera', leaf: '#2f6b3f', pot: '#d9c6ad', bg: C.sage },
    variants: plantSizes('MON', [24, 15, 6]),
  },
  {
    slug: 'snake-plant-laurentii', name: 'Snake Plant Laurentii', latinName: 'Dracaena trifasciata', category: PLANTS,
    description: 'Nearly indestructible. Tolerates low light and irregular watering, and its upright leaves fit narrow corners. A great first plant.',
    price: 29, light: 'low', care: 'easy', petSafe: false, rating: 4.9, reviewCount: 688, featured: true,
    tags: ['low maintenance', 'air purifying', 'beginner'], art: { kind: 'snake', leaf: '#3d6b45', pot: '#2f3437', bg: C.mist },
    variants: plantSizes('SNK', [40, 22, 9], [15, 35]),
  },
  {
    slug: 'boston-fern', name: 'Boston Fern', latinName: 'Nephrolepis exaltata', category: PLANTS,
    description: 'Soft, arching fronds that love humidity. Perfect for bathrooms and kitchens. Non-toxic to cats and dogs.',
    price: 24, light: 'medium', care: 'moderate', petSafe: true, rating: 4.5, reviewCount: 203,
    tags: ['humidity', 'hanging', 'pet friendly'], art: { kind: 'fern', leaf: '#4f8a3c', pot: '#c96f4a', bg: C.sand },
    variants: plantSizes('FRN', [18, 12, 0]),
  },
  {
    slug: 'golden-pothos', name: 'Golden Pothos', latinName: 'Epipremnum aureum', category: PLANTS,
    description: 'Trailing heart-shaped leaves splashed with gold. Thrives on shelves and in hanging planters, and bounces back from neglect.',
    price: 19, compareAtPrice: 24, light: 'low', care: 'easy', petSafe: false, rating: 4.7, reviewCount: 531, featured: true,
    tags: ['trailing', 'beginner', 'low maintenance'], art: { kind: 'pothos', leaf: '#5b9a3a', pot: '#f1ede4', bg: C.cream },
    variants: plantSizes('PTH', [55, 30, 12], [12, 28]),
  },
  {
    slug: 'fiddle-leaf-fig', name: 'Fiddle Leaf Fig', latinName: 'Ficus lyrata', category: PLANTS,
    description: 'Big, glossy, violin-shaped leaves on a tree-like stem. Needs a bright spot and a stable routine, but rewards you with real drama.',
    price: 59, light: 'bright', care: 'expert', petSafe: false, rating: 4.3, reviewCount: 158,
    tags: ['statement', 'tree'], art: { kind: 'fiddle', leaf: '#2e5e34', pot: '#b9a58c', bg: C.clay },
    variants: plantSizes('FIG', [8, 6, 3], [30, 70]),
  },
  {
    slug: 'parlor-palm', name: 'Parlor Palm', latinName: 'Chamaedorea elegans', category: PLANTS,
    description: 'A soft, feathery palm that has decorated living rooms since Victorian times. Happy in lower light and safe around pets.',
    price: 34, light: 'low', care: 'easy', petSafe: true, rating: 4.6, reviewCount: 241, featured: true,
    tags: ['pet friendly', 'tropical', 'air purifying'], art: { kind: 'palm', leaf: '#3f7a44', pot: '#e8dccb', bg: C.sage },
    variants: plantSizes('PLM', [20, 14, 7]),
  },
  {
    slug: 'zz-plant', name: 'ZZ Plant', latinName: 'Zamioculcas zamiifolia', category: PLANTS,
    description: 'Waxy, deep-green leaves that look polished all year. Stores water in its rhizomes, so it is fine if you forget about it for weeks.',
    price: 32, light: 'low', care: 'easy', petSafe: false, rating: 4.8, reviewCount: 377,
    tags: ['low maintenance', 'beginner', 'office'], art: { kind: 'zz', leaf: '#245c33', pot: '#2f3437', bg: C.mist },
    variants: plantSizes('ZZP', [26, 18, 4]),
  },
  {
    slug: 'calathea-orbifolia', name: 'Calathea Orbifolia', latinName: 'Goeppertia orbifolia', category: PLANTS,
    description: 'Huge round leaves with silver stripes that fold up at night. Pet safe, loves humidity and filtered light.',
    price: 36, light: 'medium', care: 'expert', petSafe: true, rating: 4.2, reviewCount: 96,
    tags: ['pet friendly', 'humidity', 'patterned'], art: { kind: 'monstera', leaf: '#6f9a6a', pot: '#f1ede4', bg: C.blush },
    variants: plantSizes('CAL', [10, 7, 2]),
  },
  {
    slug: 'spider-plant', name: 'Spider Plant', latinName: 'Chlorophytum comosum', category: PLANTS,
    description: 'Striped, arching leaves and little baby plants you can propagate. Non-toxic, easy, and happy almost anywhere.',
    price: 16, light: 'medium', care: 'easy', petSafe: true, rating: 4.7, reviewCount: 289,
    tags: ['pet friendly', 'beginner', 'hanging'], art: { kind: 'snake', leaf: '#7fb069', pot: '#c96f4a', bg: C.sand },
    variants: plantSizes('SPD', [45, 25, 10], [10, 24]),
  },
  {
    slug: 'golden-barrel-cactus', name: 'Golden Barrel Cactus', latinName: 'Echinocactus grusonii', category: SUCCULENTS,
    description: 'A sculptural globe covered in golden spines. Wants as much sun as you can give it and very little water.',
    price: 22, light: 'bright', care: 'easy', petSafe: false, rating: 4.6, reviewCount: 142,
    tags: ['sun lover', 'drought tolerant'], art: { kind: 'cactus', leaf: '#5d8f4e', pot: '#d9c6ad', bg: C.clay },
    variants: plantSizes('CAC', [30, 16, 5], [14, 30]),
  },
  {
    slug: 'echeveria-trio', name: 'Echeveria Trio', category: SUCCULENTS,
    description: 'Three rosette succulents in soft blues and pinks. Perfect for a sunny windowsill and very forgiving.',
    price: 18, light: 'bright', care: 'easy', petSafe: true, rating: 4.7, reviewCount: 220, featured: true,
    tags: ['pet friendly', 'gift', 'drought tolerant'], art: { kind: 'succulent', leaf: '#8fb3a6', pot: '#f1ede4', bg: C.blush },
    variants: [
      { sku: 'ECH-3', label: 'Set of 3', priceDelta: 0, stock: 34 },
      { sku: 'ECH-6', label: 'Set of 6', priceDelta: 14, stock: 12 },
    ],
  },
  {
    slug: 'aloe-vera', name: 'Aloe Vera', latinName: 'Aloe barbadensis', category: SUCCULENTS,
    description: 'Thick, gel-filled leaves and a tidy shape. Likes bright light and a deep watering every couple of weeks.',
    price: 17, light: 'bright', care: 'easy', petSafe: false, rating: 4.5, reviewCount: 184,
    tags: ['sun lover', 'drought tolerant', 'beginner'], art: { kind: 'succulent', leaf: '#6c9a6f', pot: '#c96f4a', bg: C.sand },
    variants: plantSizes('ALO', [28, 14, 0], [10, 22]),
  },
  {
    slug: 'haworthia-zebra', name: 'Zebra Haworthia', latinName: 'Haworthiopsis attenuata', category: SUCCULENTS,
    description: 'A small, striped succulent that copes with less light than most. Ideal for desks.',
    price: 12, light: 'medium', care: 'easy', petSafe: true, rating: 4.8, reviewCount: 133,
    tags: ['pet friendly', 'desk', 'small space'], art: { kind: 'succulent', leaf: '#3f6b4a', pot: '#2f3437', bg: C.mist },
    variants: [{ sku: 'HAW-S', label: 'Small · 9 cm pot', priceDelta: 0, stock: 60 }],
  },
  {
    slug: 'terracotta-classic', name: 'Classic Terracotta Pot', category: POTS,
    description: 'Breathable, unglazed clay with a drainage hole and saucer. The pot plants actually prefer.',
    price: 14, rating: 4.7, reviewCount: 302, tags: ['drainage', 'breathable'],
    art: { kind: 'pot', leaf: '#c96f4a', pot: '#c96f4a', bg: C.sand },
    variants: [
      { sku: 'TER-12', label: '12 cm', priceDelta: 0, stock: 80 },
      { sku: 'TER-17', label: '17 cm', priceDelta: 6, stock: 60 },
      { sku: 'TER-24', label: '24 cm', priceDelta: 14, stock: 25 },
    ],
  },
  {
    slug: 'matte-ceramic-planter', name: 'Matte Ceramic Planter', category: POTS,
    description: 'A minimal stoneware planter with a soft matte glaze and hidden drainage insert.',
    price: 32, compareAtPrice: 38, rating: 4.6, reviewCount: 117, featured: true, tags: ['minimal', 'gift'],
    art: { kind: 'pot', leaf: '#e9e4da', pot: '#e9e4da', bg: C.mist },
    variants: [
      { sku: 'CER-W', label: 'Chalk white', priceDelta: 0, stock: 30 },
      { sku: 'CER-C', label: 'Charcoal', priceDelta: 0, stock: 18 },
      { sku: 'CER-S', label: 'Sage', priceDelta: 0, stock: 0 },
    ],
  },
  {
    slug: 'woven-basket-planter', name: 'Woven Seagrass Basket', category: POTS,
    description: 'Hand-woven seagrass with a waterproof liner. Hides plastic nursery pots for an instant upgrade.',
    price: 28, rating: 4.4, reviewCount: 88, tags: ['natural', 'handmade'],
    art: { kind: 'pot', leaf: '#c9ad7f', pot: '#c9ad7f', bg: C.cream },
    variants: [
      { sku: 'BSK-M', label: 'Medium', priceDelta: 0, stock: 22 },
      { sku: 'BSK-L', label: 'Large', priceDelta: 10, stock: 9 },
    ],
  },
  {
    slug: 'brass-watering-can', name: 'Brass Watering Can', category: CARE,
    description: 'A 1 L can with a long, narrow spout for precise watering without splashing the leaves.',
    price: 42, rating: 4.9, reviewCount: 74, tags: ['gift', 'tool'],
    art: { kind: 'can', leaf: '#c8a45a', pot: '#c8a45a', bg: C.clay },
    variants: [{ sku: 'CAN-1', label: '1 L', priceDelta: 0, stock: 15 }],
  },
  {
    slug: 'glass-plant-mister', name: 'Glass Plant Mister', category: CARE,
    description: 'Fine-mist sprayer for ferns, calatheas and other humidity lovers.',
    price: 16, rating: 4.5, reviewCount: 121, tags: ['humidity', 'tool'],
    art: { kind: 'mister', leaf: '#9cc3c9', pot: '#9cc3c9', bg: C.mist },
    variants: [{ sku: 'MST-1', label: '300 ml', priceDelta: 0, stock: 40 }],
  },
  {
    slug: 'indoor-plant-food', name: 'Indoor Plant Food', category: CARE,
    description: 'A gentle, balanced liquid feed. One capful per litre every two weeks in spring and summer.',
    price: 11, rating: 4.6, reviewCount: 265, tags: ['fertiliser'],
    art: { kind: 'mister', leaf: '#5b9a3a', pot: '#5b9a3a', bg: C.sage },
    variants: [
      { sku: 'FOD-250', label: '250 ml', priceDelta: 0, stock: 70 },
      { sku: 'FOD-500', label: '500 ml', priceDelta: 7, stock: 35 },
    ],
  },
];
