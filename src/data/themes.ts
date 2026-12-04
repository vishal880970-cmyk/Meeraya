export type ThemeId = 'ivory' | 'terracotta' | 'midnight' | 'emerald';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  seasonNote: string;
  isDark: boolean;
  swatchHex: string;
  accentHex: string;
  heroImage: string;
  heroImageAlt: string;
  heroCaption: string;
  defaultFabricId: string;
  studio3D: {
    sceneBg: number;
    fogColor: number;
    pedestalColor: number;
    pedestalRimColor: number;
    keyLightColor: number;
    keyLightIntensity: number;
    hemiSkyColor: number;
    hemiGroundColor: number;
    hemiIntensity: number;
    rimLightColor: number;
    rimLightIntensity: number;
  };
}

export const MEERAYA_THEMES: ThemeConfig[] = [
  {
    id: 'ivory',
    name: 'Ivory Atelier',
    seasonNote: 'Chanderi & Handloom Cotton',
    isDark: false,
    swatchHex: '#FAF8F5',
    accentHex: '#8C621C',
    heroImage: './src/assets/images/hero_meeraya_ivory_1796361681539.jpg',
    heroImageAlt: 'Model in Meeraya ivory handwoven Chanderi short kurti in a sunlit sandstone courtyard',
    heroCaption: 'Morning Courtyard Edit · Jaipur',
    defaultFabricId: 'chanderi_ivory',
    studio3D: {
      sceneBg: 0xefe9de,
      fogColor: 0xefe9de,
      pedestalColor: 0xe3dacb,
      pedestalRimColor: 0x9a7532,
      keyLightColor: 0xfff3de,
      keyLightIntensity: 2.3,
      hemiSkyColor: 0xf7f9ff,
      hemiGroundColor: 0xbda88b,
      hemiIntensity: 1.0,
      rimLightColor: 0xffdfab,
      rimLightIntensity: 1.4,
    },
  },
  {
    id: 'terracotta',
    name: 'Jaipur Terracotta',
    seasonNote: 'Sandstone & Gota-Patti',
    isDark: false,
    swatchHex: '#EEDFD1',
    accentHex: '#9C3829',
    heroImage: './src/assets/images/product_anarkali_jashn_1796361683185.jpg',
    heroImageAlt: 'Model twirling in Meeraya crimson terracotta tiered Anarkali against Jaipur sandstone walls',
    heroCaption: 'Festive Ghera Edit · Amber Fort',
    defaultFabricId: 'jaipur_terracotta',
    studio3D: {
      sceneBg: 0xeadcd0,
      fogColor: 0xeadcd0,
      pedestalColor: 0xdcc5b4,
      pedestalRimColor: 0xa64432,
      keyLightColor: 0xffe9d2,
      keyLightIntensity: 2.35,
      hemiSkyColor: 0xfff5ec,
      hemiGroundColor: 0xa6745d,
      hemiIntensity: 1.0,
      rimLightColor: 0xffc69e,
      rimLightIntensity: 1.45,
    },
  },
  {
    id: 'midnight',
    name: 'Jashn Midnight',
    seasonNote: 'Obsidian Silk & Zardozi',
    isDark: true,
    swatchHex: '#17151C',
    accentHex: '#D4AF37',
    heroImage: './src/assets/images/hero_meeraya_midnight_1796361682623.jpg',
    heroImageAlt: 'Model wearing Meeraya charcoal and gold zardozi Anarkali gown in a candlelit stone archway',
    heroCaption: 'Candlelight Couture · Udaipur',
    defaultFabricId: 'jashn_obsidian',
    studio3D: {
      sceneBg: 0x131118,
      fogColor: 0x131118,
      pedestalColor: 0x1f1c26,
      pedestalRimColor: 0xd4af37,
      keyLightColor: 0xffdfb0,
      keyLightIntensity: 2.4,
      hemiSkyColor: 0x6c6f8c,
      hemiGroundColor: 0x2a1f18,
      hemiIntensity: 0.9,
      rimLightColor: 0xffd17a,
      rimLightIntensity: 1.9,
    },
  },
  {
    id: 'emerald',
    name: 'Emerald Durbar',
    seasonNote: 'Katan Banarasi & Brass',
    isDark: true,
    swatchHex: '#11221B',
    accentHex: '#C9A242',
    heroImage: './src/assets/images/product_banarasi_saree_1796361684104.jpg',
    heroImageAlt: 'Deep emerald Katan silk Banarasi saree with antique gold zari brocade draped on dress form',
    heroCaption: 'Heirloom Loom Archive · Varanasi',
    defaultFabricId: 'banarasi_emerald',
    studio3D: {
      sceneBg: 0x0d1b15,
      fogColor: 0x0d1b15,
      pedestalColor: 0x162b22,
      pedestalRimColor: 0xc9a242,
      keyLightColor: 0xfff0d1,
      keyLightIntensity: 2.35,
      hemiSkyColor: 0x688c7d,
      hemiGroundColor: 0x1d261c,
      hemiIntensity: 0.92,
      rimLightColor: 0xf4cf74,
      rimLightIntensity: 1.85,
    },
  },
];

export function getThemeById(id: ThemeId): ThemeConfig {
  return MEERAYA_THEMES.find((t) => t.id === id) ?? MEERAYA_THEMES[0];
}
