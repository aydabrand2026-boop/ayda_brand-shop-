import { useState } from 'react';
import { formatPriceDA } from '../data/catalog';

export default function ProductModal({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onClose,
}) {
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || ''
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes('M') ? 'M' : product.sizes[0] || 'One Size'
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const isDiscounted = product.originalPrice !== null;

  const handleAdd = () => {
    onAddToBag(product, selectedColor, selectedSize);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-ink/50 backdrop-blur-[2px] p-0 md:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="w-full max-w-md md:max-w-2xl bg-card rounded-t-card md:rounded-card shadow-card border border-border-subtle overflow-hidden max-h-[92vh] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image */}
        <div className="relative h-72 md:h-auto md:w-1/2 bg-tint shrink-0">
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover ${product.imagePosition}`}
          />
          {product.badge && (
            <span
              className={`absolute top-3 left-3 font-body text-label-xs px-2.5 py-1 rounded-full shadow-media ${
                product.badge.variant === 'accent'
                  ? 'bg-accent text-on-dark'
                  : 'bg-card text-ink'
              }`}
            >
              {product.badge.text}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-card/90 text-ink shadow-media flex items-center justify-center hover:bg-tint transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Details */}
        <div className="p-5 flex flex-col gap-4 overflow-y-auto flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-body-sm text-muted">
              {product.categoryLabel}
            </span>
            <span className="font-mono text-[12px] text-muted">
              {product.sku}
            </span>
          </div>

          <div>
            <h2 className="font-headline text-heading-lg text-ink">
              {product.name}
            </h2>
            <div className="mt-1.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5 tabular-nums">
                <span
                  className={`font-body text-heading-md ${
                    isDiscounted ? 'text-accent' : 'text-ink'
                  }`}
                >
                  {formatPriceDA(product.price)}
                </span>
                {isDiscounted && (
                  <span className="font-body text-body-sm text-muted line-through">
                    {formatPriceDA(product.originalPrice)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <span
                  className="material-symbols-outlined text-[15px] text-accent"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                <span className="font-body text-body-sm font-semibold text-ink tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <span className="font-body text-body-sm text-muted tabular-nums">
                  ({product.reviews})
                </span>
              </div>
            </div>
          </div>

          <p className="font-body text-body-md text-muted">
            {product.description}
          </p>

          {/* Color Selector */}
          <div className="flex flex-col gap-2">
            <span className="font-body text-label-md text-ink">
              Color: <span className="font-normal text-muted">{selectedColor}</span>
            </span>
            <div className="flex items-center gap-2.5">
              {product.colors.map((color) => {
                const active = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    aria-label={color.name}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                      active
                        ? 'ring-2 ring-ink ring-offset-2 ring-offset-card'
                        : 'border border-border-subtle'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="flex flex-col gap-2">
            <span className="font-body text-label-md text-ink">Size</span>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-11 px-3 py-2 rounded-btn font-body text-label-md border transition-colors duration-120 ease-out ${
                      active
                        ? 'bg-ink text-on-dark border-ink'
                        : 'bg-card text-ink border-border-subtle hover:bg-tint'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-auto pt-3 flex items-center gap-2.5 border-t border-border-subtle">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-ink text-on-dark font-body text-label-md py-3.5 px-6 rounded-full hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {addedFeedback ? 'check' : 'shopping_bag'}
              </span>
              <span>{addedFeedback ? 'Added to Bag' : 'Add to Bag'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`w-12 h-12 rounded-full border border-border-subtle flex items-center justify-center transition-colors ${
                isWishlisted ? 'text-accent bg-tint' : 'text-ink bg-card hover:bg-tint'
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={
                  isWishlisted
                    ? { fontVariationSettings: "'FILL' 1" }
                    : undefined
                }
                aria-hidden="true"
              >
                favorite
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
