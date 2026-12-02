import { useEffect, useState } from 'react';
import { formatPriceDA } from '../data/catalog';

const CLOSE_MS = 220;

export default function WishlistDrawer({
  isOpen,
  items,
  onClose,
  onRemove,
  onSelectProduct,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const [removingIds, setRemovingIds] = useState([]);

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

  const handleRemove = (id) => {
    setRemovingIds((prev) => [...prev, id]);
    setTimeout(() => {
      onRemove(id);
      setRemovingIds((prev) => prev.filter((x) => x !== id));
    }, 220);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[2px] ${
        closing ? 'anim-backdrop-out pointer-events-none' : 'anim-backdrop-in'
      }`}
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
    >
      <div
        className={`w-full max-w-md bg-canvas h-full flex flex-col shadow-card border-l border-border-subtle ${
          closing ? 'anim-drawer-right-out' : 'anim-drawer-right-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 bg-card border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <h2 className="font-headline text-heading-md text-ink">
              Saved Wishlist
            </h2>
            <span className="font-body text-label-xs bg-tint text-ink px-2 py-0.5 rounded-full tabular-nums">
              {items.length}
            </span>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close wishlist"
            className="w-9 h-9 rounded-full hover:bg-tint flex items-center justify-center text-ink transition-colors anim-tap"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-3 anim-stagger-item">
              <div className="w-12 h-12 rounded-full bg-tint flex items-center justify-center text-muted">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  favorite
                </span>
              </div>
              <p className="font-headline text-heading-md text-ink">
                Your wishlist is empty
              </p>
              <p className="font-body text-body-sm text-muted">
                Tap the heart icon on any piece to save your favorites here.
              </p>
            </div>
          ) : (
            items.map((product, idx) => {
              const isRemoving = removingIds.includes(product.id);
              return (
                <div
                  key={product.id}
                  style={{ animationDelay: `${idx * 200}ms` }}
                  className={`bg-card border border-border-subtle rounded-card p-3 flex items-center gap-3 shadow-media anim-stagger-item ${
                    isRemoving ? 'anim-item-removing' : ''
                  }`}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    onClick={() => {
                      requestClose();
                      setTimeout(() => onSelectProduct(product), CLOSE_MS);
                    }}
                    className="w-20 h-24 rounded-media object-cover object-top bg-tint cursor-pointer shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className="font-body text-body-sm text-muted truncate">
                      {product.categoryLabel}
                    </span>
                    <h3
                      onClick={() => {
                        requestClose();
                        setTimeout(() => onSelectProduct(product), CLOSE_MS);
                      }}
                      className="font-headline text-title-sm text-ink truncate cursor-pointer hover:underline"
                    >
                      {product.name}
                    </h3>
                    <span className="font-body text-label-md text-ink tabular-nums">
                      {formatPriceDA(product.price)}
                    </span>
                    <div className="mt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          requestClose();
                          setTimeout(() => onSelectProduct(product), CLOSE_MS);
                        }}
                        className="font-body text-label-xs bg-ink text-on-dark px-3 py-1.5 rounded-full hover:opacity-90 transition-opacity anim-tap"
                      >
                        Select Size &amp; Add
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(product.id)}
                        className="font-body text-label-xs text-muted hover:text-accent transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
