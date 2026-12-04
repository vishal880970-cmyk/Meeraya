export type Model3DId =
  | 'anarkali'
  | 'lehenga_bridal'
  | 'saree'
  | 'kurta_set'
  | 'short_kurti'
  | 'jhumka_bridal'
  | 'mojari_potli'
  | 'charkha_loom';

export type CollectionCategory =
  | 'All'
  | 'Short Kurtis'
  | 'Kurta Sets'
  | 'Anarkali'
  | 'Sarees'
  | 'Bridal Craft';

export interface Model3DSpec {
  id: Model3DId;
  name: string;
  subtitle: string;
  craftTechnique: string;
  partCountLabel: string;
}

export interface FabricFinish {
  id: string;
  name: string;
  weave: string;
  primaryColor: string;
  secondaryColor: string;
  zariColor: string;
  sheenColor: string;
  roughness: number;
  metalness: number;
  sheen: number;
  patternType: 'chanderi' | 'gota' | 'banarasi' | 'zardozi' | 'blockprint';
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<CollectionCategory, 'All'>;
  priceInr: number;
  fabricNote: string;
  craftOrigin: string;
  deliveryNote: string;
  description: string;
  image?: string;
  svgVariant?: 'chandbali' | 'mojari' | 'lehenga';
  model3DId: Model3DId;
  defaultFabricId: string;
  sizes: string[];
  featuredTag?: string;
}

export const MODEL_3D_CATALOG: Model3DSpec[] = [
  {
    id: 'anarkali',
    name: '16-Kali Anarkali',
    subtitle: 'Fluted Ghera & Sheer Dupatta',
    craftTechnique: 'Hand-pleated kalis with metallic gota-patti border',
    partCountLabel: '11-part silhouette',
  },
  {
    id: 'lehenga_bridal',
    name: 'Rajwada Bridal Lehenga',
    subtitle: 'Double-Can-Can Skirt & Veil',
    craftTechnique: 'Zardozi velvet choli with latkan tassels & scalloped veil',
    partCountLabel: '12-part bridal',
  },
  {
    id: 'saree',
    name: 'Banarasi Katan Saree',
    subtitle: 'Sculpted Pallu & Zari Border',
    craftTechnique: 'Kadhua brocade pallu cascade with kundan pin',
    partCountLabel: '8-part drape',
  },
  {
    id: 'kurta_set',
    name: '3-Piece Kurta Set',
    subtitle: 'Mandarin Collar & Farshi Flair',
    craftTechnique: 'Kashmiri aari yoke embroidery with Chanderi stole',
    partCountLabel: '10-part ensemble',
  },
  {
    id: 'short_kurti',
    name: 'Chanderi Short Kurti',
    subtitle: 'Everyday Indo-Western Silhouette',
    craftTechnique: 'Dabu hand-block print with tailored wide trousers',
    partCountLabel: '7-part garment',
  },
  {
    id: 'jhumka_bridal',
    name: 'Chandbali & Jhumka Suite',
    subtitle: 'Kundan Filigree & Pearl Drops',
    craftTechnique: '22k antique gold finish with instanced freshwater pearls',
    partCountLabel: '11-part heirloom',
  },
  {
    id: 'mojari_potli',
    name: 'Zardozi Mojari & Potli',
    subtitle: 'Curved Nokh Toe & Drawstring Clutch',
    craftTechnique: 'Hand-stitched velvet uppers with braided metallic cord',
    partCountLabel: '9-part craft pair',
  },
  {
    id: 'charkha_loom',
    name: 'Heritage Charkha Spindle',
    subtitle: 'Hand-Spun Mulmul Tribute',
    craftTechnique: 'Seasoned teakwood wheel with brass spindle & silk cone',
    partCountLabel: '8-part kinetic loom',
  },
];

export const FABRIC_FINISHES: FabricFinish[] = [
  {
    id: 'chanderi_ivory',
    name: 'Chanderi Ivory',
    weave: 'Silk-Cotton Blend',
    primaryColor: '#EFE6D5',
    secondaryColor: '#DCCBB0',
    zariColor: '#B58938',
    sheenColor: '#FFF8EB',
    roughness: 0.62,
    metalness: 0.04,
    sheen: 0.65,
    patternType: 'chanderi',
  },
  {
    id: 'jaipur_terracotta',
    name: 'Jaipur Crimson',
    weave: 'Gota Mulmul',
    primaryColor: '#A63A2B',
    secondaryColor: '#7C261A',
    zariColor: '#D6A84E',
    sheenColor: '#FF9E85',
    roughness: 0.56,
    metalness: 0.06,
    sheen: 0.72,
    patternType: 'gota',
  },
  {
    id: 'banarasi_emerald',
    name: 'Banarasi Emerald',
    weave: 'Pure Katan Silk',
    primaryColor: '#134E3A',
    secondaryColor: '#0A3124',
    zariColor: '#D8B254',
    sheenColor: '#5FC49D',
    roughness: 0.36,
    metalness: 0.14,
    sheen: 0.9,
    patternType: 'banarasi',
  },
  {
    id: 'jashn_obsidian',
    name: 'Obsidian Zardozi',
    weave: 'Velvet & Organza',
    primaryColor: '#232028',
    secondaryColor: '#151318',
    zariColor: '#DFB958',
    sheenColor: '#8B81A3',
    roughness: 0.48,
    metalness: 0.1,
    sheen: 0.85,
    patternType: 'zardozi',
  },
  {
    id: 'indigo_block',
    name: 'Bagru Indigo',
    weave: 'Breathable Cambric',
    primaryColor: '#25446B',
    secondaryColor: '#182E4A',
    zariColor: '#E8DFCF',
    sheenColor: '#86A9D4',
    roughness: 0.76,
    metalness: 0.02,
    sheen: 0.35,
    patternType: 'blockprint',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'noor-short-kurti',
    sku: 'MRY-SK-101',
    name: 'Noor Indigo Block Short Kurti',
    category: 'Short Kurtis',
    priceInr: 2490,
    fabricNote: '100% Hand-Spun Cambric Cotton',
    craftOrigin: 'Bagru, Rajasthan',
    deliveryNote: 'Dispatches in 24 hrs',
    description:
      'Breathable everyday short kurti carved with traditional Bagru indigo motifs, notched mandarin collar, and relaxed 3/4 sleeves tailored to pair effortlessly with wide-leg trousers or denim.',
    image: './src/assets/images/product_short_kurti_1796361684144.jpg',
    model3DId: 'short_kurti',
    defaultFabricId: 'indigo_block',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    featuredTag: 'Everyday Edit',
  },
  {
    id: 'aanya-kurta-set',
    sku: 'MRY-KS-204',
    name: 'Aanya Kashmiri 3-Piece Kurta Set',
    category: 'Kurta Sets',
    priceInr: 5890,
    fabricNote: 'Mulmul Cotton · Organza Dupatta',
    craftOrigin: 'Srinagar & Jaipur',
    deliveryNote: 'Ready to Ship',
    description:
      'Three-piece sage-ivory ensemble featuring delicate floral aari embroidery across the yoke, straight-cut tapered trousers with pin-tuck hems, and a scalloped sheer organza dupatta.',
    image: './src/assets/images/product_kurta_set_1796361682549.jpg',
    model3DId: 'kurta_set',
    defaultFabricId: 'chanderi_ivory',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    featuredTag: 'Bestseller',
  },
  {
    id: 'jashn-gota-anarkali',
    sku: 'MRY-AN-308',
    name: 'Jashn Tiered Gota-Patti Anarkali',
    category: 'Anarkali',
    priceInr: 8450,
    fabricNote: 'Chanderi Silk · 16-Panel Ghera',
    craftOrigin: 'Jaipur Atelier',
    deliveryNote: 'Made to Order · 5 Days',
    description:
      'Floor-grazing 16-kalidar tiered Anarkali crafted in terracotta crimson Chanderi, finished with hand-beaten antique gold gota-patti borders and a matching gossamer dupatta.',
    image: './src/assets/images/product_anarkali_jashn_1796361683185.jpg',
    model3DId: 'anarkali',
    defaultFabricId: 'jaipur_terracotta',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    featuredTag: 'Jashn Edit',
  },
  {
    id: 'kashi-katan-saree',
    sku: 'MRY-SR-412',
    name: 'Kashi Emerald Katan Banarasi Saree',
    category: 'Sarees',
    priceInr: 14900,
    fabricNote: 'Pure Katan Mulberry Silk · Tested Zari',
    craftOrigin: 'Varanasi Looms',
    deliveryNote: 'Heirloom Packaging',
    description:
      'Handwoven over eighteen loom-days in Varanasi, this emerald Katan silk saree features dense shikargah floral motifs and a wide antique gold zari pallu with unstitched silk blouse fabric.',
    image: './src/assets/images/product_banarasi_saree_1796361684104.jpg',
    model3DId: 'saree',
    defaultFabricId: 'banarasi_emerald',
    sizes: ['Free Size (5.5m + 0.9m Blouse)'],
    featuredTag: 'Handloom Archive',
  },
  {
    id: 'zoya-zardozi-anarkali',
    sku: 'MRY-AN-519',
    name: 'Zoya Midnight Zardozi Anarkali',
    category: 'Anarkali',
    priceInr: 11200,
    fabricNote: 'Silk Velvet · Dabka Zardozi',
    craftOrigin: 'Lucknow & Delhi',
    deliveryNote: 'Ready to Ship',
    description:
      'Evening couture Anarkali cut in deep charcoal silk with hand-knotted gold dabka and resham embroidery across the bodice and hemline, paired with a gossamer bordered dupatta.',
    image: './src/assets/images/hero_meeraya_midnight_1796361682623.jpg',
    model3DId: 'anarkali',
    defaultFabricId: 'jashn_obsidian',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    featuredTag: 'Nazakat Couture',
  },
  {
    id: 'meher-chanderi-kurti',
    sku: 'MRY-SK-118',
    name: 'Meher Ivory Zari Short Kurti & Trouser',
    category: 'Short Kurtis',
    priceInr: 3250,
    fabricNote: 'Chanderi Silk-Cotton · Linen Bottom',
    craftOrigin: 'Chanderi, MP',
    deliveryNote: 'Dispatches in 24 hrs',
    description:
      'Luminous sunlit ivory short kurti woven with subtle zari butis along the placket and cuffs, styled with breathable tailored ecru linen trousers for effortless day-to-evening dressing.',
    image: './src/assets/images/hero_meeraya_ivory_1796361681539.jpg',
    model3DId: 'short_kurti',
    defaultFabricId: 'chanderi_ivory',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  },
  {
    id: 'nazakat-chandbali-suite',
    sku: 'MRY-BC-603',
    name: 'Nazakat Kundan Chandbali & Choker',
    category: 'Bridal Craft',
    priceInr: 4600,
    fabricNote: '22k Gold-Plated Brass · Freshwater Pearls',
    craftOrigin: 'Bikaner Jadau',
    deliveryNote: 'Velvet Keepsake Box',
    description:
      'Architectural crescent chandbali earrings and matching filigree choker set with faceted ruby and emerald stones and hand-strung pearl drops, modeled in full 3D for close inspection.',
    svgVariant: 'chandbali',
    model3DId: 'jhumka_bridal',
    defaultFabricId: 'jashn_obsidian',
    sizes: ['Adjustable Free Size'],
    featuredTag: '3D Heirloom',
  },
  {
    id: 'ruhani-mojari-potli',
    sku: 'MRY-BC-609',
    name: 'Ruhani Velvet Mojari & Potli Pair',
    category: 'Bridal Craft',
    priceInr: 3850,
    fabricNote: 'Silk Velvet · Hand-Zardozi · Leather Sole',
    craftOrigin: 'Patiala & Agra',
    deliveryNote: 'Ready to Ship',
    description:
      'Cushioned artisan mojaris featuring the signature curved nokh toe and metallic zardozi embroidery, paired with a matching pleated silk potli bag finished with braided gold cord.',
    svgVariant: 'mojari',
    model3DId: 'mojari_potli',
    defaultFabricId: 'jaipur_terracotta',
    sizes: ['EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41'],
  },
  {
    id: 'rajwada-bridal-lehenga',
    sku: 'MRY-BL-701',
    name: 'Rajwada Crimson Zardozi Bridal Lehenga',
    category: 'Bridal Craft',
    priceInr: 28500,
    fabricNote: 'Raw Silk Velvet · Double Can-Can · Latkans',
    craftOrigin: 'Jaipur Royal Atelier',
    deliveryNote: 'Made to Measure · 12 Days',
    description:
      'Regal multi-panel bridal lehenga tailored with scalloped velvet choli, 24-motif temple zardozi kamarbandh, swinging pearl latkans, and a gossamer embroidered veil dupatta.',
    svgVariant: 'lehenga',
    model3DId: 'lehenga_bridal',
    defaultFabricId: 'jaipur_terracotta',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    featuredTag: 'Couture Bridal',
  },
];

export const CATEGORIES: CollectionCategory[] = [
  'All',
  'Short Kurtis',
  'Kurta Sets',
  'Anarkali',
  'Sarees',
  'Bridal Craft',
];

export function getFabricById(id: string): FabricFinish {
  return FABRIC_FINISHES.find((f) => f.id === id) ?? FABRIC_FINISHES[0];
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
