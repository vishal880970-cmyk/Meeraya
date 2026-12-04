import { useState } from 'react';
import { Box, Heart, ShoppingBag } from 'lucide-react';
import { formatInr, type Product } from '../data/catalog';
import CraftArtworkSVG from './CraftArtworkSVG';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onInspect: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onInspect,
  onQuickAdd,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [chosenSize, setChosenSize] = useState(
    product.sizes.includes('M') ? 'M' : product.sizes[0],
  );

  return (
    <article
      className="group rounded-xl border overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* 4:3 Editorial Media Frame */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden cursor-pointer"
        style={{ backgroundColor: 'var(--media-backdrop)' }}
        onClick={() => onInspect(product)}
      >
        {product.image && !imgError ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : product.svgVariant ? (
          <CraftArtworkSVG variant={product.svgVariant} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <Box className="w-8 h-8 mb-2" style={{ color: 'var(--accent)' }} />
            <p className="font-display text-xl font-semibold">{product.name}</p>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/65 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between text-white">
          <span className="text-[11px] font-medium tracking-wide">
            Interactive 360° Studio
          </span>
          <span className="text-[11px] font-semibold">Inspect →</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border cursor-pointer transition-colors"
          style={{
            backgroundColor: 'var(--bg-dock)',
            borderColor: 'var(--border-subtle)',
            color: isWishlisted ? 'var(--accent)' : 'var(--text-primary)',
          }}
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <p
            className="text-xs font-medium tracking-wide"
            style={{ color: 'var(--text-muted)' }}
          >
            {product.category} · {product.craftOrigin}
            {product.featuredTag ? ` · ${product.featuredTag}` : ''}
          </p>

          <div className="flex items-baseline justify-between gap-3">
            <h3
              onClick={() => onInspect(product)}
              className="text-base font-semibold leading-snug cursor-pointer hover:underline underline-offset-4"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                color: 'var(--text-primary)',
              }}
            >
              {product.name}
            </h3>
            <span
              className="text-[15px] font-semibold tabular-nums shrink-0"
              style={{ color: 'var(--text-primary)' }}
            >
              {formatInr(product.priceInr)}
            </span>
          </div>

          <p
            className="text-xs leading-relaxed line-clamp-2"
            style={{ color: 'var(--text-secondary)' }}
          >
            {product.fabricNote} — {product.deliveryNote}
          </p>

          {/* Inline Size Picker */}
          {product.sizes.length > 1 && (
            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
              {product.sizes.map((sz) => {
                const active = sz === chosenSize;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setChosenSize(sz)}
                    className="px-2 py-1 rounded text-[11px] font-medium border cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: active
                        ? 'var(--text-primary)'
                        : 'transparent',
                      color: active ? 'var(--bg-canvas)' : 'var(--text-secondary)',
                      borderColor: active
                        ? 'var(--text-primary)'
                        : 'var(--border-subtle)',
                    }}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="grid grid-cols-2 gap-2.5 pt-3 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => onInspect(product)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Box className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            Inspect 3D
          </button>

          <button
            type="button"
            onClick={() => onQuickAdd(product, chosenSize)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Bag
          </button>
        </div>
      </div>
    </article>
  );
}
