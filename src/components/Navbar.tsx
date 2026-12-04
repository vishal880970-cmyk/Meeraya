import { ShoppingBag } from 'lucide-react';

interface NavbarProps {
  bagCount: number;
  onOpenBag: () => void;
}

export default function Navbar({ bagCount, onOpenBag }: NavbarProps) {
  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-2xl md:text-[26px] font-semibold tracking-[0.14em] whitespace-nowrap shrink-0"
          style={{ color: 'var(--text-primary)' }}
        >
          MEERAYA
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          <a
            href="#atelier"
            className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            style={{ color: 'var(--text-primary)' }}
          >
            3D Atelier
          </a>
          <a
            href="#pavilion"
            className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            3D Pavilion
          </a>
          <a
            href="#collections"
            className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            Collections
          </a>
          <a
            href="#craft"
            className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            Craft
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onOpenBag}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-fg)',
          }}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span className="tabular-nums">Bag ({bagCount})</span>
        </button>
      </div>
    </header>
  );
}
