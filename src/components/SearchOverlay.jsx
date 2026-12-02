import { useEffect, useRef, useState } from 'react';
import { formatPriceDA, PRODUCTS } from '../data/catalog';

const CLOSE_MS = 220;

export default function SearchOverlay({
  isOpen,
  query,
  onQueryChange,
  onSelectProduct,
  onClose,
}) {
  const inputRef = useRef(null);
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    } else if (rendered) {
      setClosing(true);
      const t = setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, CLOSE_MS);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isOpen, rendered]);

  if (!rendered) return null;

  const requestClose = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      setRendered(false);
      setClosing(false);
      onClose();
    }, CLOSE_MS);
  };

  const q = query.trim().toLowerCase();
  const matches = q
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      )
    : PRODUCTS.slice(0, 4);

  return (
    <div
      className={`fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px] flex flex-col ${
        closing ? 'anim-backdrop-out pointer-events-none' : 'anim-backdrop-in'
      }`}
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
    >
      <div
        className={`w-full bg-canvas border-b border-border-subtle shadow-card ${
          closing ? 'anim-search-out' : 'anim-search-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-4 py-4 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span
                className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                search
              </span>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search trench, silk, kaftan..."
                className="w-full rounded-full bg-card border border-border-subtle pl-10 pr-4 py-2.5 font-body text-body-md text-ink placeholder:text-muted focus:outline-none focus:border-ink"
              />
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close search"
              className="w-10 h-10 rounded-full bg-card border border-border-subtle flex items-center justify-center text-ink hover:bg-tint transition-colors anim-tap"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
            <span className="font-body text-label-xs text-muted uppercase tracking-wider">
              {q ? `Results (${matches.length})` : 'Popular Pieces'}
            </span>
            {matches.length === 0 ? (
              <p className="font-body text-body-sm text-muted py-4 text-center">
                No pieces found for &ldquo;{query}&rdquo;
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {matches.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      requestClose();
                      setTimeout(() => onSelectProduct(product), CLOSE_MS);
                    }}
                    className="bg-card border border-border-subtle rounded-card p-2.5 flex items-center gap-3 text-left hover:bg-tint/50 transition-colors anim-tap"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-14 h-16 rounded-media object-cover object-top bg-tint shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-body text-body-sm text-muted truncate">
                        {product.categoryLabel}
                      </p>
                      <h3 className="font-headline text-title-sm text-ink truncate">
                        {product.name}
                      </h3>
                      <span className="font-body text-label-xs text-ink tabular-nums">
                        {formatPriceDA(product.price)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
