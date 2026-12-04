import { useEffect, useState } from 'react';
import { Box, Image as ImageIcon, Ruler, ShoppingBag, X } from 'lucide-react';
import {
  FABRIC_FINISHES,
  formatInr,
  getFabricById,
  type Product,
} from '../data/catalog';
import type { ThemeConfig } from '../data/themes';
import Atelier3DCanvas from './Atelier3DCanvas';
import CraftArtworkSVG from './CraftArtworkSVG';

interface ProductModalProps {
  product: Product | null;
  theme: ThemeConfig;
  onClose: () => void;
  onAddToBag: (product: Product, size: string, fabricId: string) => void;
}

export default function ProductModal({
  product,
  theme,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedFabricId, setSelectedFabricId] = useState('chanderi_ivory');
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    if (!product) return;
    setViewMode('3d');
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    setSelectedFabricId(product.defaultFabricId);
    setShowSizeGuide(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeFabric = getFabricById(selectedFabricId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[1060px] max-h-[92vh] overflow-y-auto rounded-2xl border shadow-2xl grid grid-cols-1 lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product studio"
          className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full flex items-center justify-center border cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left 7 Columns: 3D Studio / Lookbook Photo */}
        <div
          className="lg:col-span-7 p-4 md:p-6 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between gap-3">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: viewMode === '3d' ? 'var(--accent)' : 'transparent',
                  color: viewMode === '3d' ? 'var(--accent-fg)' : 'var(--text-primary)',
                }}
              >
                <Box className="w-3.5 h-3.5" />
                360° Interactive 3D
              </button>
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: viewMode === 'photo' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'photo' ? 'var(--accent-fg)' : 'var(--text-primary)',
                }}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Editorial Lookbook
              </button>
            </div>
            <span className="font-mono-tabular text-xs" style={{ color: 'var(--text-muted)' }}>
              {product.sku}
            </span>
          </div>

          <div className="h-[400px] md:h-[460px] w-full rounded-xl overflow-hidden">
            {viewMode === '3d' ? (
              <Atelier3DCanvas
                theme={theme}
                modelId={product.model3DId}
                fabricId={selectedFabricId}
                onSelectFabric={setSelectedFabricId}
                compact
                showModelSwitcher={false}
                embedded={false}
              />
            ) : product.image ? (
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl"
              />
            ) : product.svgVariant ? (
              <div className="w-full h-full rounded-xl overflow-hidden">
                <CraftArtworkSVG variant={product.svgVariant} />
              </div>
            ) : null}
          </div>
        </div>

        {/* Right 5 Columns: Contiguous Purchase Module */}
        <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {product.category} · {product.craftOrigin}
              </p>
              <h2 className="font-display text-3xl font-semibold mt-1 leading-tight text-balance">
                {product.name}
              </h2>
              <p className="mt-2 text-2xl font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                {formatInr(product.priceInr)}
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Inclusive of all taxes · {product.deliveryNote}
              </p>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {product.description}
            </p>

            {/* Fabric Weave Selector */}
            <div className="pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold">3D Weave &amp; Colorway</span>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {activeFabric.name} · {activeFabric.weave}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                {FABRIC_FINISHES.map((fab) => {
                  const active = fab.id === selectedFabricId;
                  return (
                    <button
                      key={fab.id}
                      type="button"
                      onClick={() => setSelectedFabricId(fab.id)}
                      title={fab.name}
                      aria-label={`Select ${fab.name}`}
                      className="w-8 h-8 rounded-full border-2 cursor-pointer transition-transform"
                      style={{
                        backgroundColor: fab.primaryColor,
                        borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                        transform: active ? 'scale(1.12)' : 'scale(1)',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-semibold">Select Size</span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((v) => !v)}
                  className="inline-flex items-center gap-1 font-medium underline underline-offset-4 cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className="px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--text-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--bg-canvas)' : 'var(--text-primary)',
                        borderColor: active ? 'var(--text-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {showSizeGuide && (
                <div
                  className="mt-3 p-3 rounded-lg border text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="grid grid-cols-4 gap-2 font-semibold pb-1.5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span>Size</span>
                    <span>Bust (in)</span>
                    <span>Waist (in)</span>
                    <span>Hip (in)</span>
                  </div>
                  {[
                    ['XS', '32', '26', '35'],
                    ['S', '34', '28', '37'],
                    ['M', '36', '30', '39'],
                    ['L', '38', '32', '41'],
                    ['XL', '40', '34', '43'],
                  ].map((row) => (
                    <div key={row[0]} className="grid grid-cols-4 gap-2 py-1 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{row[0]}</span>
                      <span>{row[1]}</span>
                      <span>{row[2]}</span>
                      <span>{row[3]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t space-y-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => {
                onAddToBag(product, selectedSize, selectedFabricId);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Bag — {formatInr(product.priceInr)}
            </button>
            <p className="text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
              Complimentary express shipping across India above ₹2,999 · Easy 14-day exchange
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
