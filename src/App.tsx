import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  Box,
  Check,
  Palette,
  Search,
  Sparkles,
} from 'lucide-react';
import Atelier3DCanvas from './components/Atelier3DCanvas';
import CartDrawer, { type CartItem } from './components/CartDrawer';
import GalleryPavilion3D from './components/GalleryPavilion3D';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import {
  CATEGORIES,
  MODEL_3D_CATALOG,
  PRODUCTS,
  getFabricById,
  type CollectionCategory,
  type Model3DId,
  type Product,
} from './data/catalog';
import { MEERAYA_THEMES, getThemeById, type ThemeId } from './data/themes';

const HERO_LOOKBOOK_SHOTS = [
  {
    src: './src/assets/images/hero_meeraya_ivory_1796361681539.jpg',
    label: 'Chanderi Courtyard',
    caption: 'Morning Courtyard Edit · Jaipur',
    modelId: 'short_kurti' as Model3DId,
  },
  {
    src: './src/assets/images/product_anarkali_jashn_1796361683185.jpg',
    label: 'Gota-Patti Anarkali',
    caption: 'Festive Ghera Edit · Amber Fort',
    modelId: 'anarkali' as Model3DId,
  },
  {
    src: './src/assets/images/hero_meeraya_midnight_1796361682623.jpg',
    label: 'Midnight Zardozi',
    caption: 'Candlelight Couture · Udaipur',
    modelId: 'lehenga_bridal' as Model3DId,
  },
  {
    src: './src/assets/images/product_banarasi_saree_1796361684104.jpg',
    label: 'Katan Banarasi',
    caption: 'Heirloom Loom Archive · Varanasi',
    modelId: 'saree' as Model3DId,
  },
];

const CRAFT_HOUSES: Array<{
  house: string;
  region: string;
  modelId: Model3DId;
  fabricId: string;
}> = [
  { house: '16-Kali Gota', region: 'Jaipur Atelier', modelId: 'anarkali', fabricId: 'jaipur_terracotta' },
  { house: 'Bridal Zardozi', region: 'Rajwada Craft', modelId: 'lehenga_bridal', fabricId: 'jaipur_terracotta' },
  { house: 'Katan Silk', region: 'Varanasi Looms', modelId: 'saree', fabricId: 'banarasi_emerald' },
  { house: 'Kashmiri Aari', region: 'Srinagar & Jaipur', modelId: 'kurta_set', fabricId: 'chanderi_ivory' },
  { house: 'Dabu Hand-Block', region: 'Bagru Cambric', modelId: 'short_kurti', fabricId: 'indigo_block' },
  { house: 'Bikaner Jadau', region: 'Heirloom Filigree', modelId: 'jhumka_bridal', fabricId: 'jashn_obsidian' },
];

type SortOption = 'featured' | 'price-asc' | 'price-desc';

const TESTIMONIALS = [
  {
    quote:
      'Rotating the 16-Kali Anarkali in 3D showed me the exact gota-patti hem width before ordering. It arrived in Bengaluru in three days and draped identically to the atelier preview.',
    name: 'Ritika Malhotra',
    role: 'Architect · Bengaluru',
  },
  {
    quote:
      'I switched between the Chanderi Ivory and Bagru Indigo finishes in the studio to match my sister’s haldi palette. The breathable cotton feels weightless even in May heat.',
    name: 'Devika Singhania',
    role: 'Creative Director · Mumbai',
  },
];

const CRAFT_PILLARS = [
  {
    index: '01.',
    title: 'Bagru & Sanganer Hand-Block',
    detail:
      'Carved teakwood blocks pressed onto pre-washed 60s cambric cotton using natural indigo and madder root dyes.',
  },
  {
    index: '02.',
    title: 'Varanasi Katan Silk Looms',
    detail:
      'Single-pit handloom weaves taking up to eighteen days per saree, finished with tested gold zari brocade borders.',
  },
  {
    index: '03.',
    title: 'Jaipur Gota-Patti & Aari',
    detail:
      'Hand-appliquéd metallic ribbons and Kashmiri floral crewel stitches calibrated for graceful flared ghera movement.',
  },
  {
    index: '04.',
    title: 'True-to-Weave 3D Atelier',
    detail:
      'Inspect every pleat, dupatta drape, and zari border at 360 degrees before your garment leaves our Jaipur studio.',
  },
];

const STORAGE_KEYS = {
  theme: 'meeraya_theme_v1',
  cart: 'meeraya_cart_v1',
  wishlist: 'meeraya_wishlist_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.theme, 'ivory');
    return MEERAYA_THEMES.some((t) => t.id === saved)
      ? (saved as ThemeId)
      : 'ivory';
  });
  const [heroModelId, setHeroModelId] = useState<Model3DId>('anarkali');
  const [heroFabricId, setHeroFabricId] = useState<string>(() =>
    getThemeById(
      MEERAYA_THEMES.some((t) => t.id === readStorage<string>(STORAGE_KEYS.theme, 'ivory'))
        ? (readStorage<ThemeId>(STORAGE_KEYS.theme, 'ivory'))
        : 'ivory',
    ).defaultFabricId,
  );
  const [heroLookIndex, setHeroLookIndex] = useState<number | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<CollectionCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, []),
  );

  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, []),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeTheme = useMemo(() => getThemeById(themeId), [themeId]);
  const background3DPaused = Boolean(inspectedProduct);

  // Dynamic canonical URL and OpenGraph URL for custom domain deployments
  useEffect(() => {
    const currentUrl = window.location.origin + window.location.pathname;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = currentUrl;
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', activeTheme.id);
    if (activeTheme.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.content = activeTheme.swatchHex;
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(activeTheme.id));
    } catch {
      // Ignore quota errors
    }
  }, [activeTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
    } catch {
      // Ignore quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [wishlist]);

  const handleThemeChange = (nextThemeId: ThemeId) => {
    const next = getThemeById(nextThemeId);
    setThemeId(nextThemeId);
    setHeroFabricId(next.defaultFabricId);
    setHeroLookIndex(null);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const handleAddToBag = (
    product: Product,
    size?: string,
    fabricId?: string,
  ) => {
    const chosenSize =
      size ?? (product.sizes.includes('M') ? 'M' : product.sizes[0]);
    const chosenFabric = fabricId ?? product.defaultFabricId;
    const key = `${product.id}__${chosenSize}__${chosenFabric}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          key,
          product,
          size: chosenSize,
          fabricId: chosenFabric,
          quantity: 1,
        },
      ];
    });
    showToast(`Added ${product.name} (${chosenSize}) to your bag`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const filteredProducts = useMemo(() => {
    const list = PRODUCTS.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (wishlistOnly && !wishlist.includes(product.id)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          product.name.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.fabricNote.toLowerCase().includes(q) ||
          product.craftOrigin.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return list;
  }, [selectedCategory, searchQuery, wishlistOnly, wishlist, sortBy]);

  const totalBagCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const activeHeroLook =
    heroLookIndex !== null ? HERO_LOOKBOOK_SHOTS[heroLookIndex] : null;
  const displayedHeroSrc = activeHeroLook
    ? activeHeroLook.src
    : activeTheme.heroImage;
  const displayedHeroCaption = activeHeroLook
    ? activeHeroLook.caption
    : activeTheme.heroCaption;
  const activeModelSpec =
    MODEL_3D_CATALOG.find((m) => m.id === heroModelId) ?? MODEL_3D_CATALOG[0];
  const activeHeroFabric = getFabricById(heroFabricId);
  const matchingHeroProduct = PRODUCTS.find((p) => p.model3DId === heroModelId);

  return (
    <div id="top" className="min-h-screen flex flex-col">
      <Navbar bagCount={totalBagCount} onOpenBag={() => setCartOpen(true)} />

      <main className="flex-1">
        {/* SECTION 1: EDITORIAL COUTURE HERO & INSTANT THEME SWITCHER */}
        <section className="max-w-[1320px] mx-auto px-5 md:px-8 pt-8 pb-12 md:pt-12 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Copy, Actions & Live Theme Switcher */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-7 py-2">
              <div className="space-y-5">
                <p
                  className="text-xs font-medium tracking-wide"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Meeraya Couture · Jaipur &amp; Varanasi Looms · Handcrafted in India
                </p>

                <h1
                  className="font-display font-semibold leading-[1.03] text-balance"
                  style={{ fontSize: 'clamp(2.5rem, 4.3vw, 4.2rem)' }}
                >
                  Heritage <em className="italic font-normal" style={{ color: 'var(--accent)' }}>Indian</em> couture, crafted for modern movement.
                </h1>

                <p
                  className="text-[15px] leading-relaxed max-w-[50ch]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Explore breathable Bagru short kurtis, Kashmiri 3-piece kurta sets, 16-kalidar gota-patti Anarkalis, and pure Katan Banarasi sarees—each sculpted in interactive 3D.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#collections"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    Shop Collections
                    <ArrowDownRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#atelier"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Box className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    Explore 3D Atelier
                  </a>
                </div>

                <div
                  className="grid grid-cols-3 gap-4 pt-4 border-t"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div>
                    <p className="font-display text-2xl font-semibold tabular-nums">8</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      3D Couture Models
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-semibold tabular-nums">5</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Handloom Weaves
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-semibold tabular-nums">360°</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Haveli Inspection
                    </p>
                  </div>
                </div>
              </div>

              {/* Instant Multi-Theme Switcher */}
              <div
                className="p-4 rounded-xl border space-y-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Palette className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    Atelier Theme Palette
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {activeTheme.name} · {activeTheme.seasonNote}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {MEERAYA_THEMES.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleThemeChange(t.id)}
                        className="flex items-center gap-2 px-2.5 py-2.5 rounded-lg border text-left text-xs font-medium cursor-pointer transition-colors"
                        style={{
                          backgroundColor: active
                            ? 'var(--bg-elevated)'
                            : 'transparent',
                          borderColor: active
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span
                          className="w-4 h-4 rounded-full border shrink-0 flex items-center justify-center"
                          style={{
                            backgroundColor: t.swatchHex,
                            borderColor: t.accentHex,
                          }}
                        >
                          {active && (
                            <Check
                              className="w-2.5 h-2.5"
                              style={{ color: t.isDark ? '#ffffff' : '#181715' }}
                            />
                          )}
                        </span>
                        <span className="truncate">{t.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Full-Height Campaign Lookbook Portrait + Filmstrip Switcher */}
            <div
              className="lg:col-span-7 relative min-h-[400px] lg:min-h-[560px] rounded-2xl overflow-hidden border"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--media-backdrop)',
              }}
            >
              <img
                src={displayedHeroSrc}
                alt={activeTheme.heroImageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-opacity duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

              {/* Campaign Lookbook Filmstrip Thumbnails */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 p-1.5 rounded-xl bg-black/45 border border-white/20">
                {HERO_LOOKBOOK_SHOTS.map((shot, idx) => {
                  const isActive = displayedHeroSrc === shot.src;
                  return (
                    <button
                      key={shot.label}
                      type="button"
                      onClick={() => {
                        setHeroLookIndex(idx);
                        setHeroModelId(shot.modelId);
                      }}
                      title={shot.label}
                      aria-label={`Preview ${shot.label}`}
                      className="w-11 h-11 rounded-lg overflow-hidden border-2 transition-transform cursor-pointer shrink-0"
                      style={{
                        borderColor: isActive ? '#ffffff' : 'rgba(255,255,255,0.28)',
                        transform: isActive ? 'scale(1.06)' : 'scale(1)',
                      }}
                    >
                      <img
                        src={shot.src}
                        alt={shot.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
                <div>
                  <p className="text-xs text-white/80">
                    Seasonal Campaign · {activeTheme.name}
                  </p>
                  <p className="font-display text-2xl md:text-3xl font-semibold leading-tight mt-0.5">
                    {displayedHeroCaption}
                  </p>
                </div>
                <a
                  href="#atelier"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white text-stone-900 whitespace-nowrap shrink-0"
                >
                  Inspect in 3D
                  <ArrowDownRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* REGIONAL ARTISAN GUILD SELECTOR BAR */}
        <section
          aria-label="Regional Indian Craft Houses"
          className="border-t"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {CRAFT_HOUSES.map((item) => {
              const isSelected = heroModelId === item.modelId;
              return (
                <a
                  key={item.house}
                  href="#atelier"
                  onClick={() => {
                    setHeroModelId(item.modelId);
                    setHeroFabricId(item.fabricId);
                  }}
                  className="group px-3 py-2 rounded-lg border transition-colors text-left"
                  style={{
                    backgroundColor: isSelected ? 'var(--bg-surface)' : 'transparent',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                  }}
                >
                  <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {item.house}
                  </p>
                  <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {item.region}
                  </p>
                </a>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: FULL-WIDTH INTERACTIVE 3D COUTURE ATELIER */}
        <section
          id="atelier"
          className="border-y py-14 md:py-18"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="max-w-[1320px] mx-auto px-5 md:px-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Interactive 3D Haveli Atelier · 8 Sculpted Craft Models
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1 text-balance">
                  Rotate, explode, and re-weave every silhouette
                </h2>
              </div>
              <p
                className="text-sm max-w-[46ch]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Switch between eight artisanal 3D models inside our Rajasthani Haveli stage, toggle Daylight, Runway, or Candlelight moods, and re-weave silk finishes live.
              </p>
            </div>

            <div className="h-[550px] md:h-[620px] w-full">
              <Atelier3DCanvas
                theme={activeTheme}
                modelId={heroModelId}
                fabricId={heroFabricId}
                onSelectModel={setHeroModelId}
                onSelectFabric={setHeroFabricId}
                onShopModel={(mId) => {
                  const match = PRODUCTS.find((p) => p.model3DId === mId);
                  if (match) setInspectedProduct(match);
                }}
                embedded
                paused={background3DPaused}
              />
            </div>

            {/* Live Specimen & Weave Specification Bar */}
            <div
              className="p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="space-y-0.5">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Active 3D Specimen · {activeModelSpec.partCountLabel}
                </p>
                <p className="font-display text-xl font-semibold">
                  {activeModelSpec.name} — {activeModelSpec.craftTechnique}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Weave: <strong style={{ color: 'var(--text-primary)' }}>{activeHeroFabric.name}</strong> ({activeHeroFabric.weave})
                </span>
                <button
                  type="button"
                  onClick={() => setHeroModelId('lehenga_bridal')}
                  className="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                  style={{
                    backgroundColor:
                      heroModelId === 'lehenga_bridal' ? 'var(--accent)' : 'var(--bg-surface)',
                    color:
                      heroModelId === 'lehenga_bridal' ? 'var(--accent-fg)' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  Inspect Bridal Lehenga
                </button>
                {matchingHeroProduct && (
                  <button
                    type="button"
                    onClick={() => setInspectedProduct(matchingHeroProduct)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    Open Purchase Studio
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: CURATED COLLECTIONS CATALOG */}
        <section
          id="collections"
          className="max-w-[1320px] mx-auto px-5 md:px-8 py-16 md:py-20 space-y-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Ready-to-Wear &amp; Heirloom Craft · Pan-India Express Delivery
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1">
                Signature Collections
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search kurtis, zari, Bagru..."
                  className="pl-8 pr-3 py-2 rounded-lg border text-xs w-52 focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>

              <button
                type="button"
                onClick={() => setWishlistOnly((v) => !v)}
                className="px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: wishlistOnly
                    ? 'var(--accent)'
                    : 'var(--bg-elevated)',
                  color: wishlistOnly ? 'var(--accent-fg)' : 'var(--text-primary)',
                  borderColor: wishlistOnly
                    ? 'var(--accent)'
                    : 'var(--border-subtle)',
                }}
              >
                Saved ({wishlist.length})
              </button>
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 p-1 rounded-xl border overflow-x-auto"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {CATEGORIES.map((category) => {
              const active = category === selectedCategory;
              const count =
                category === 'All'
                  ? PRODUCTS.length
                  : PRODUCTS.filter((p) => p.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className="px-4 py-2 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--bg-elevated)'
                      : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  {category}{' '}
                  <span className="tabular-nums opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          {filteredProducts.length === 0 ? (
            <div
              className="py-16 text-center rounded-xl border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <p className="font-display text-2xl font-semibold">
                No matching garments found
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                Clear your search filter or switch to All Collections to view all nine pieces.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                  setWishlistOnly(false);
                }}
                className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onInspect={(p) => setInspectedProduct(p)}
                  onQuickAdd={(p, sz) => handleAddToBag(p, sz)}
                />
              ))}
            </div>
          )}
        </section>

        {/* SECTION 4: MULTI-PEDESTAL 3D RUNWAY PAVILION */}
        <section
          id="pavilion"
          className="border-t py-14 md:py-18"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="max-w-[1320px] mx-auto px-5 md:px-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Interactive Runway Gallery · Six Sculpted Silhouettes
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1 text-balance">
                  Walk the Meeraya 3D Pavilion
                </h2>
              </div>
              <p
                className="text-sm max-w-[46ch]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Hover any pedestal to elevate the piece, click to glide the camera into focus, or select a plinth below.
              </p>
            </div>

            <GalleryPavilion3D
              theme={activeTheme}
              paused={background3DPaused}
              onInspectProduct={(p) => setInspectedProduct(p)}
              onAddToBag={(p) => handleAddToBag(p)}
            />
          </div>
        </section>

        {/* SECTION 5: HERITAGE CRAFTSMANSHIP & CLIENT PROOF */}
        <section
          id="craft"
          className="border-t py-16 md:py-20"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="max-w-[1320px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Atelier Provenance · Handloom Guilds
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1 text-balance">
                  Crafted by regional karigars, inspected in 3D before dispatch.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                {CRAFT_PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="p-5 rounded-xl border space-y-2"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <h3 className="font-display text-xl font-semibold">
                      {pillar.index} {pillar.title}
                    </h3>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.name}
                  className="p-6 rounded-xl border space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    “{item.quote}”
                  </p>
                  <footer className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.name}
                    </span>{' '}
                    · {item.role}
                  </footer>
                </blockquote>
              ))}

              <div
                className="p-5 rounded-xl border flex items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div>
                  <p className="text-sm font-semibold">
                    Explore the Kinetic 3D Charkha Loom
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Inspect our spinning wheel and silk yarn bobbin in the 3D Atelier.
                  </p>
                </div>
                <a
                  href="#atelier"
                  onClick={() => setHeroModelId('charkha_loom')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  View Loom
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer
        className="border-t py-10"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-5 md:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-xl font-semibold tracking-[0.14em]">
              MEERAYA
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              © 2026 Meeraya Couture Pvt. Ltd. · Jaipur &amp; Varanasi · Handcrafted in India
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <a href="#atelier" className="hover:underline underline-offset-4">
              3D Atelier
            </a>
            <a href="#collections" className="hover:underline underline-offset-4">
              Collections
            </a>
            <a href="#pavilion" className="hover:underline underline-offset-4">
              3D Pavilion
            </a>
            <a href="#craft" className="hover:underline underline-offset-4">
              Karigar Guilds
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="font-medium underline underline-offset-4 cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              Open Bag ({totalBagCount})
            </button>
          </div>
        </div>
      </footer>

      <ProductModal
        product={inspectedProduct}
        theme={activeTheme}
        onClose={() => setInspectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      {toastMessage && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50">
          <div
            className="px-4 py-2.5 rounded-lg border shadow-lg text-xs font-medium"
            style={{
              backgroundColor: 'var(--text-primary)',
              color: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
