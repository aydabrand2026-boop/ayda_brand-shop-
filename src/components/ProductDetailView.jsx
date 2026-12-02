import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flyToCart } from '../animations';
import { formatPriceDA } from '../data/catalog';
import HeartButton from './HeartButton';

const FALLBACK_GALLERY = [
  './images/promo-autumn.jpg',
  './images/cat-women.jpg',
  './images/prod-trench.jpg',
  './images/prod-knit.jpg',
];

const AUTOPLAY_INTERVAL_MS = 3500;
const SLIDE_DURATION_MS = 600;

export default function ProductDetailView({
  product,
  isWishlisted,
  cartCount,
  cartPopping = false,
  onToggleWishlist,
  onAddToBag,
  onBuyNow,
  onOpenCart,
  onBack,
  onShowToast,
}) {
  const gallery = useMemo(
    () =>
      [
        product.image,
        ...FALLBACK_GALLERY.filter((img) => img !== product.image),
      ].slice(0, 4),
    [product.image]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [slideDir, setSlideDir] = useState('next'); // 'next' | 'prev'
  const [slideKey, setSlideKey] = useState(0);
  const [imgFadeKey, setImgFadeKey] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || ''
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes('S')
      ? 'S'
      : product.sizes.includes('M')
        ? 'M'
        : product.sizes[0] || 'One Size'
  );
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [sizePopped, setSizePopped] = useState('');
  const [colorPopped, setColorPopped] = useState('');
  const [isExitingToCart, setIsExitingToCart] = useState(false);

  const mainImgRef = useRef(null);
  const headerCartRef = useRef(null);
  const activeIndexRef = useRef(0);
  const autoPlayStoppedRef = useRef(false);
  const autoPlayTimerRef = useRef(null);
  const slideCleanupTimerRef = useRef(null);
  const touchStartXRef = useRef(null);

  const activeImage = gallery[activeIndex] || gallery[0];
  const prevImage = prevIndex !== null ? gallery[prevIndex] : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [product.id]);

  // Preload gallery images to prevent blank frames during transitions
  useEffect(() => {
    gallery.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [gallery]);

  const stopAutoPlayPermanently = useCallback(() => {
    autoPlayStoppedRef.current = true;
    if (autoPlayTimerRef.current) {
      clearInterval(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
  }, []);

  const goToIndex = useCallback(
    (targetIdx, direction, isManual = false) => {
      if (isManual) {
        stopAutoPlayPermanently();
      }
      const current = activeIndexRef.current;
      if (targetIdx === current) return;

      const reduced = window.matchMedia?.(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (slideCleanupTimerRef.current) {
        clearTimeout(slideCleanupTimerRef.current);
        slideCleanupTimerRef.current = null;
      }

      if (reduced) {
        activeIndexRef.current = targetIdx;
        setPrevIndex(null);
        setActiveIndex(targetIdx);
        return;
      }

      const resolvedDir =
        direction || (targetIdx > current ? 'next' : 'prev');
      setSlideDir(resolvedDir);
      setPrevIndex(current);
      activeIndexRef.current = targetIdx;
      setActiveIndex(targetIdx);
      setSlideKey((k) => k + 1);

      slideCleanupTimerRef.current = setTimeout(() => {
        setPrevIndex(null);
        slideCleanupTimerRef.current = null;
      }, SLIDE_DURATION_MS);
    },
    [stopAutoPlayPermanently]
  );

  // Auto-play every 3.5s, pausing when tab is hidden, resetting per product
  useEffect(() => {
    activeIndexRef.current = 0;
    autoPlayStoppedRef.current = false;
    setActiveIndex(0);
    setPrevIndex(null);

    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduced || gallery.length <= 1) return undefined;

    const startTimer = () => {
      if (autoPlayTimerRef.current || autoPlayStoppedRef.current || document.hidden) {
        return;
      }
      autoPlayTimerRef.current = setInterval(() => {
        if (autoPlayStoppedRef.current || document.hidden) return;
        const nextIdx = (activeIndexRef.current + 1) % gallery.length;
        goToIndex(nextIdx, 'next', false);
      }, AUTOPLAY_INTERVAL_MS);
    };

    const stopTimer = () => {
      if (autoPlayTimerRef.current) {
        clearInterval(autoPlayTimerRef.current);
        autoPlayTimerRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopTimer();
      } else if (!autoPlayStoppedRef.current) {
        startTimer();
      }
    };

    startTimer();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopTimer();
      if (slideCleanupTimerRef.current) {
        clearTimeout(slideCleanupTimerRef.current);
        slideCleanupTimerRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [product.id, gallery.length, goToIndex]);

  const isDiscounted = product.originalPrice !== null;

  const handleSelectImage = (targetIdx) => {
    const dir = targetIdx > activeIndex ? 'next' : 'prev';
    goToIndex(targetIdx, dir, true);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) < 36) return;

    // Swipe left (diff < 0) -> next image (enters from right); swipe right -> prev image
    if (diff < 0) {
      const nextIdx = (activeIndex + 1) % gallery.length;
      goToIndex(nextIdx, 'next', true);
    } else {
      const prevIdx = (activeIndex - 1 + gallery.length) % gallery.length;
      goToIndex(prevIdx, 'prev', true);
    }
  };

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/#product-${product.id}`;
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard errors
    }
    setCopiedFeedback(true);
    onShowToast('تم نسخ الرابط');
    setTimeout(() => setCopiedFeedback(false), 1500);
  };

  const handleSelectColor = (colorName) => {
    setSelectedColor(colorName);
    setColorPopped(colorName);
    setImgFadeKey((k) => k + 1);
    setTimeout(() => setColorPopped(''), 300);
  };

  const handleSelectSize = (size) => {
    setSelectedSize(size);
    setSizePopped(size);
    setTimeout(() => setSizePopped(''), 280);
  };

  const handleAdd = () => {
    setAddedFeedback(true);
    flyToCart(mainImgRef.current, headerCartRef.current, () => {
      onAddToBag(product, selectedColor, selectedSize);
    });
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleBuyNow = () => {
    if (isExitingToCart) return;
    setIsExitingToCart(true);
    setTimeout(() => {
      onBuyNow(product, selectedColor, selectedSize);
      setIsExitingToCart(false);
    }, 320);
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-canvas ${
        isExitingToCart ? 'anim-product-exit pointer-events-none' : ''
      }`}
    >
      {/* Contextual Top Header */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-border-subtle">
        <div className="max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to store"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-card border border-border-subtle text-ink hover:bg-tint transition-colors anim-tap"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <span className="font-headline text-heading-md text-ink tracking-wider uppercase">
            ayda.brand
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy product link"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-card border border-border-subtle text-ink hover:bg-tint transition-colors anim-tap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {copiedFeedback ? 'check' : 'link'}
              </span>
            </button>
            <button
              ref={headerCartRef}
              type="button"
              onClick={onOpenCart}
              aria-label="Shopping bag"
              className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-card border border-border-subtle text-ink hover:bg-tint transition-colors anim-tap ${
                cartPopping ? 'anim-cart-bounce' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span
                  className={`absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-accent text-on-dark font-body text-[10px] font-semibold flex items-center justify-center tabular-nums ${
                    cartPopping ? 'anim-badge-pop' : ''
                  }`}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-4 pt-4 pb-12">
        <div className="flex flex-col md:grid md:grid-cols-12 md:gap-8 md:items-start gap-5">
          {/* 1. Product Image Gallery */}
          <section className="flex flex-col gap-3 md:col-span-6">
            <div
              data-product-hero-target
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative h-[380px] md:h-[480px] w-full rounded-card overflow-hidden bg-card border border-border-subtle shadow-card"
              style={{ viewTransitionName: 'product-hero' }}
            >
              {prevImage && (
                <img
                  key={`out-${slideKey}`}
                  src={prevImage}
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-cover ${product.imagePosition} ${
                    slideDir === 'next'
                      ? 'anim-slide-out-next'
                      : 'anim-slide-out-prev'
                  }`}
                />
              )}
              <img
                ref={mainImgRef}
                key={`in-${slideKey}-${imgFadeKey}`}
                src={activeImage}
                alt={product.name}
                className={`relative w-full h-full object-cover ${product.imagePosition} ${
                  prevImage
                    ? slideDir === 'next'
                      ? 'anim-slide-in-next'
                      : 'anim-slide-in-prev'
                    : imgFadeKey > 0
                      ? 'anim-img-fade'
                      : ''
                }`}
              />
              {product.badge && (
                <span
                  className={`absolute top-3 left-3 font-body text-label-xs px-3 py-1 rounded-full shadow-media ${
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
                ariaLabel={isWishlisted ? 'Remove from wishlist' : 'Like product'}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-card shadow-card border border-border-subtle flex items-center justify-center hover:bg-tint transition-colors"
                iconSizeClass="text-[20px]"
              />
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-2.5">
              {gallery.map((imgUrl, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => handleSelectImage(idx)}
                    className={`h-20 rounded-media overflow-hidden bg-tint shadow-media transition-all anim-tap ${
                      isActive
                        ? 'border-2 border-ink opacity-100'
                        : 'border border-border-subtle opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right Column on Desktop / Stacked on Mobile */}
          <div className="flex flex-col gap-5 md:col-span-6">
            {/* 2. Title, Category, Rating & Price */}
            <section className="bg-card border border-border-subtle rounded-card shadow-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-muted">
                  {product.categoryLabel}
                </span>
                <div className="flex items-center gap-1">
                  <span
                    className="material-symbols-outlined text-[16px] text-accent"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    star
                  </span>
                  <span className="font-body text-body-sm font-semibold text-ink tabular-nums">
                    {product.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <h1 className="font-headline text-heading-lg text-ink">
                {product.name}
              </h1>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                <div className="flex items-baseline gap-2.5 tabular-nums">
                  <span
                    className={`font-body text-[20px] font-bold ${
                      isDiscounted ? 'text-accent' : 'text-ink'
                    }`}
                  >
                    {formatPriceDA(product.price)}
                  </span>
                  {isDiscounted && (
                    <span className="font-body text-body-md text-muted line-through">
                      {formatPriceDA(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* 3. Color & Size Selectors */}
            <section className="bg-card border border-border-subtle rounded-card shadow-card p-4 flex flex-col gap-4">
              {/* Colors */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-md text-ink">
                    Color:{' '}
                    <span className="font-normal text-muted">
                      {selectedColor}
                    </span>
                  </span>
                  <span className="font-body text-body-sm text-muted">
                    {product.colors.length + product.extraColorsCount} available
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {product.colors.map((color) => {
                    const active = selectedColor === color.name;
                    const popped = colorPopped === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => handleSelectColor(color.name)}
                        aria-label={color.name}
                        className={`w-8 h-8 rounded-full border border-border-subtle transition-all duration-200 ${
                          active ? 'ring-2 ring-ink ring-offset-2' : ''
                        } ${popped ? 'anim-swatch-pop' : ''}`}
                        style={{ backgroundColor: color.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-border-subtle" />

              {/* Sizes */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-md text-ink">
                    Size:{' '}
                    <span className="font-normal text-muted">
                      {selectedSize}
                    </span>
                  </span>
                </div>
                <div
                  className={`grid gap-2 ${
                    product.sizes.length === 1 ? 'grid-cols-2' : 'grid-cols-5'
                  }`}
                >
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    const popped = sizePopped === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleSelectSize(size)}
                        className={`py-2.5 rounded-btn border font-body text-label-md transition-colors duration-200 ${
                          active
                            ? 'border-ink bg-ink text-on-dark'
                            : 'border-border-subtle bg-canvas text-ink hover:bg-tint'
                        } ${popped ? 'anim-size-pop' : ''}`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 4. Product Description */}
            <section className="bg-card border border-border-subtle rounded-card shadow-card p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-heading-md text-ink">
                  Description
                </h2>
                <span className="font-mono text-[12px] text-muted">
                  {product.sku}
                </span>
              </div>
              <p className="font-body text-body-md text-muted leading-relaxed">
                {product.description}
              </p>
            </section>

            {/* 5. Purchase & Add to Bag Actions */}
            <section className="flex flex-col gap-3 pt-1">
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full inline-flex items-center justify-center gap-2 bg-ink text-on-dark font-body text-label-md py-4 px-6 rounded-full shadow-card hover:opacity-90 transition-opacity anim-tap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  bolt
                </span>
                <span>Buy Now · {formatPriceDA(product.price)}</span>
              </button>

              <button
                type="button"
                onClick={handleAdd}
                className="w-full inline-flex items-center justify-center gap-2 bg-card text-ink border border-ink font-body text-label-md py-3.5 px-6 rounded-full shadow-media hover:bg-tint transition-colors anim-tap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {addedFeedback ? 'check' : 'shopping_bag'}
                </span>
                <span>{addedFeedback ? 'Added to Bag' : 'Add to Bag'}</span>
              </button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
