import { useEffect, useState } from 'react';
import { CATEGORIES } from '../data/catalog';

const CLOSE_MS = 220;

export default function MenuDrawer({
  isOpen,
  onClose,
  searchQuery,
  onSearchChange,
  activeCategory,
  onSelectCategory,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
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

  const handleCategoryClick = (categoryId) => {
    onSelectCategory(categoryId);
    requestClose();
    setTimeout(() => {
      const target = document.getElementById('catalog-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, CLOSE_MS);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-start bg-ink/45 backdrop-blur-[2px] ${
        closing ? 'anim-backdrop-out pointer-events-none' : 'anim-backdrop-in'
      }`}
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      <div
        className={`w-full max-w-xs bg-canvas h-full flex flex-col shadow-card border-r border-border-subtle ${
          closing ? 'anim-drawer-side-out' : 'anim-drawer-side-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 bg-card border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <img
              src="./images/logo.png"
              alt="ayda.brand logo"
              className="w-7 h-7 object-contain mix-blend-multiply"
            />
            <span className="font-headline text-heading-md text-ink tracking-wider uppercase">
              ayda.brand
            </span>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close menu"
            className="w-9 h-9 rounded-full hover:bg-tint flex items-center justify-center text-ink transition-colors anim-tap"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-4 flex flex-col gap-5 overflow-y-auto flex-1">
          {/* Search */}
          <div className="relative anim-stagger-item" style={{ animationDelay: '60ms' }}>
            <span
              className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search trench, silk, kaftan..."
              className="w-full rounded-full bg-card border border-border-subtle pl-10 pr-4 py-2.5 font-body text-body-sm text-ink placeholder:text-muted focus:outline-none focus:border-ink"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-1.5">
            <span
              className="font-body text-label-xs text-muted uppercase tracking-wider px-2 anim-stagger-item"
              style={{ animationDelay: '120ms' }}
            >
              Collections
            </span>
            <button
              type="button"
              onClick={() => handleCategoryClick('all')}
              style={{ animationDelay: '180ms' }}
              className={`text-left px-3 py-2.5 rounded-btn font-body text-title-sm transition-colors anim-stagger-item anim-tap ${
                activeCategory === 'all'
                  ? 'bg-ink text-on-dark'
                  : 'text-ink hover:bg-tint'
              }`}
            >
              All Pieces
            </button>
            {CATEGORIES.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                style={{ animationDelay: `${260 + idx * 100}ms` }}
                className={`text-left px-3 py-2.5 rounded-btn font-body text-title-sm transition-colors anim-stagger-item anim-tap ${
                  activeCategory === cat.id
                    ? 'bg-ink text-on-dark'
                    : 'text-ink hover:bg-tint'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Editorial Links */}
          <div className="flex flex-col gap-1.5 pt-3 border-t border-border-subtle">
            <span
              className="font-body text-label-xs text-muted uppercase tracking-wider px-2 anim-stagger-item"
              style={{ animationDelay: '660ms' }}
            >
              Highlights
            </span>
            <a
              href="#best-sellers"
              onClick={requestClose}
              style={{ animationDelay: '740ms' }}
              className="px-3 py-2 rounded-btn font-body text-body-md text-ink hover:bg-tint anim-stagger-item"
            >
              Best Sellers
            </a>
            <a
              href="#new-arrivals"
              onClick={requestClose}
              style={{ animationDelay: '840ms' }}
              className="px-3 py-2 rounded-btn font-body text-body-md text-ink hover:bg-tint anim-stagger-item"
            >
              New Arrivals
            </a>
            <a
              href="#autumn-archive"
              onClick={requestClose}
              style={{ animationDelay: '940ms' }}
              className="px-3 py-2 rounded-btn font-body text-body-md text-accent hover:bg-tint anim-stagger-item"
            >
              Autumn Archive (-20%)
            </a>
          </div>
        </div>

        <div className="p-4 border-t border-border-subtle bg-card">
          <p className="font-body text-body-sm text-muted">
            Free express shipping across Algeria over 10,000 DA.
          </p>
        </div>
      </div>
    </div>
  );
}
