import { formatPriceDA } from '../data/catalog';
import HeartButton from './HeartButton';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  animDirection = 'fade-up',
  animDelay = '0ms',
  isTransitionSource = false,
}) {
  const isDiscounted = product.originalPrice !== null;

  return (
    <article
      onClick={(e) => onSelectProduct(product, e.currentTarget)}
      data-product-id={product.id}
      data-anim={animDirection}
      data-anim-delay={animDelay}
      className="group cursor-pointer bg-card border border-border-subtle rounded-card shadow-card p-2.5 flex flex-col gap-3 anim-tap"
    >
      <div
        data-product-img
        className="relative h-64 w-full rounded-media overflow-hidden shadow-media bg-tint"
        style={isTransitionSource ? { viewTransitionName: 'product-hero' } : undefined}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover ${product.imagePosition} transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
        />

        {product.badge && (
          <span
            className={`absolute top-2.5 left-2.5 font-body text-label-xs px-2.5 py-1 rounded-full shadow-media ${
              product.badge.variant === 'accent'
                ? 'bg-accent text-on-dark'
                : 'bg-card text-ink'
            }`}
          >
            {product.badge.text}
          </span>
        )}

        <HeartButton
          isWishlisted={isWishlisted}
          onToggle={() => onToggleWishlist(product.id)}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-card shadow-media flex items-center justify-center hover:bg-tint transition-colors duration-120 ease-out"
          iconSizeClass="text-[16px]"
        />
      </div>

      <div className="flex flex-col gap-2.5 px-1.5 pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-body text-body-sm text-muted">
            {product.categoryLabel}
          </p>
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

        <h3 className="font-headline text-heading-md text-ink">
          {product.name}
        </h3>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-border-subtle">
          <div className="flex items-center gap-2 tabular-nums">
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

          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 3).map((color) => (
              <span
                key={color.name}
                title={color.name}
                style={{ backgroundColor: color.hex }}
                className="w-4 h-4 rounded-full border border-border-subtle"
              />
            ))}
            <span className="font-body text-body-sm text-muted">
              {product.extraColorsCount > 0
                ? `+${product.extraColorsCount} more`
                : `${product.colors.length} colors`}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
