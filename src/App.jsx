import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { initScrollAnimations, runFlipExpand } from './animations';
import CartDrawer from './components/CartDrawer';
import CheckoutView from './components/CheckoutView';
import MenuDrawer from './components/MenuDrawer';
import ProductCard from './components/ProductCard';
import ProductDetailView from './components/ProductDetailView';
import SearchOverlay from './components/SearchOverlay';
import WishlistDrawer from './components/WishlistDrawer';
import {
  CATEGORIES,
  HERO_DATA,
  PRODUCTS,
  PROMO_BANNER,
  TRUST_FEATURES,
} from './data/catalog';

const STORAGE_CART_KEY = 'ayda_brand_cart_v1';
const STORAGE_WISHLIST_KEY = 'ayda_brand_wishlist_v1';

export default function App() {
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [transitionProductId, setTransitionProductId] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [infoToast, setInfoToast] = useState('');
  const [cartPopping, setCartPopping] = useState(false);

  const savedScrollRef = useRef(0);
  const returningFromProductRef = useRef(false);
  const prevBagCountRef = useRef(
    cartItems.reduce((sum, item) => sum + item.qty, 0)
  );

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (selectedProduct) {
        returningFromProductRef.current = true;
        const targetY =
          savedScrollRef.current ||
          Number(sessionStorage.getItem('ayda_scroll_y') || 0);
        const runRestore = () => {
          flushSync(() => {
            setSelectedProduct(null);
          });
          window.scrollTo({ top: targetY, behavior: 'instant' });
        };
        if (
          document.startViewTransition &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          document.startViewTransition(runRestore).finished.finally(() => {
            setTransitionProductId(null);
          });
        } else {
          runRestore();
          setTransitionProductId(null);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedProduct]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    if (selectedProduct) return undefined;
    const isReturning = returningFromProductRef.current;
    if (isReturning) {
      const targetY =
        savedScrollRef.current ||
        Number(sessionStorage.getItem('ayda_scroll_y') || 0);
      window.scrollTo({ top: targetY, behavior: 'instant' });
      returningFromProductRef.current = false;
    }
    return initScrollAnimations(isReturning);
  }, [selectedProduct, activeCategory, searchQuery]);

  const showToast = (msg) => {
    setInfoToast(msg);
    setTimeout(() => setInfoToast(''), 2600);
  };

  const toggleWishlist = (productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const addToBag = (product, color, size) => {
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.id === product.id && item.color === color && item.size === size
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          color,
          size,
          qty: 1,
        },
      ];
    });
  };

  const handleBuyNow = (product, color, size) => {
    addToBag(product, color, size);
    setIsCheckoutOpen(true);
  };

  const updateCartQty = (target, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === target.id &&
          item.color === target.color &&
          item.size === target.size
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (target) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.id === target.id &&
            item.color === target.color &&
            item.size === target.size
          )
      )
    );
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchesCat =
        activeCategory === 'all' || p.categoryId === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const bestSellers = filteredProducts.filter(
    (p) => p.section === 'best-sellers'
  );
  const newArrivals = filteredProducts.filter(
    (p) => p.section === 'new-arrivals'
  );
  const wishlistedProducts = PRODUCTS.filter((p) =>
    wishlistIds.includes(p.id)
  );
  const totalBagCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    if (totalBagCount !== prevBagCountRef.current) {
      prevBagCountRef.current = totalBagCount;
      setCartPopping(true);
      const t = setTimeout(() => setCartPopping(false), 420);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [totalBagCount]);

  const openProduct = (product, cardEl) => {
    const currentY = window.scrollY;
    savedScrollRef.current = currentY;
    try {
      sessionStorage.setItem('ayda_scroll_y', String(currentY));
      sessionStorage.setItem('ayda_last_product', product.id);
    } catch {
      // Ignore storage errors
    }

    if (!window.history.state?.productId) {
      window.history.pushState({ productId: product.id }, '');
    }

    const imgBox = cardEl?.querySelector?.('[data-product-img]');
    const fromRect = imgBox ? imgBox.getBoundingClientRect() : null;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (document.startViewTransition && !reduced) {
      // Assign view-transition-name to the tapped card BEFORE capturing the OLD snapshot
      flushSync(() => {
        setTransitionProductId(product.id);
      });
      if (imgBox) {
        imgBox.style.viewTransitionName = 'product-hero';
      }

      document.startViewTransition(() => {
        flushSync(() => {
          setSelectedProduct(product);
        });
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    } else {
      flushSync(() => {
        setTransitionProductId(product.id);
        setSelectedProduct(product);
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (fromRect && !reduced) {
        runFlipExpand(fromRect, '[data-product-hero-target]');
      }
    }
  };

  const closeProduct = () => {
    if (window.history.state?.productId) {
      window.history.back();
      return;
    }
    returningFromProductRef.current = true;
    const targetY = savedScrollRef.current;
    const doClose = () => {
      flushSync(() => {
        setSelectedProduct(null);
      });
      window.scrollTo({ top: targetY, behavior: 'instant' });
    };
    if (
      document.startViewTransition &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(doClose).finished.finally(() => {
        setTransitionProductId(null);
      });
    } else {
      doClose();
      setTransitionProductId(null);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'ayda.brand — Contemporary Fashion',
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Store link copied to clipboard');
      }
    } catch {
      showToast('Share ayda.brand with friends');
    }
  };

  return (
    <>
      {isCheckoutOpen ? (
        <CheckoutView
          items={cartItems}
          onBack={() => setIsCheckoutOpen(false)}
          onOrderComplete={() => setCartItems([])}
        />
      ) : selectedProduct ? (
        <ProductDetailView
          product={selectedProduct}
          isWishlisted={wishlistIds.includes(selectedProduct.id)}
          cartCount={totalBagCount}
          cartPopping={cartPopping}
          onToggleWishlist={toggleWishlist}
          onAddToBag={addToBag}
          onBuyNow={handleBuyNow}
          onOpenCart={() => setIsCartOpen(true)}
          onBack={closeProduct}
          onShowToast={showToast}
        />
      ) : (
        <div className="min-h-screen flex flex-col bg-canvas">
      {/* FIRST SCREEN: Full-Viewport Cinematic Hero */}
      <section data-hero-section className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-ink">
        <img
          src={HERO_DATA.backgroundImage}
          alt="ayda.brand Exclusive Collection 2026"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center anim-hero-bg"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/45 to-ink/75" />

        {/* Minimal Floating Header */}
        <header className="fixed top-0 left-0 right-0 z-30 text-white anim-hero-header anim-header-scroll">
          <div className="w-full max-w-6xl mx-auto flex items-center justify-between px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open menu"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-current hover:opacity-75 transition-opacity"
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              menu
            </span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full text-current hover:opacity-75 transition-opacity anim-header-icon-1 anim-tap"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                search
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Wishlist"
              className="relative inline-flex items-center justify-center w-11 h-11 rounded-full text-current hover:opacity-75 transition-opacity anim-header-icon-1"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                favorite
              </span>
              {wishlistIds.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping bag"
              className={`relative inline-flex items-center justify-center w-11 h-11 rounded-full text-current hover:opacity-75 transition-opacity anim-header-icon-2 ${
                cartPopping ? 'anim-cart-bounce' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                shopping_bag
              </span>
              <span
                className={`absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-accent text-on-dark font-body text-[10px] font-semibold flex items-center justify-center tabular-nums ${
                  cartPopping ? 'anim-badge-pop' : ''
                }`}
              >
                {totalBagCount > 0 ? totalBagCount : ''}
              </span>
            </button>
          </div>
          </div>
        </header>

        {/* Centered Brand Logo & CTA */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-6 pb-12 gap-5">
          <div className="anim-hero-logo">
            <img
              src={HERO_DATA.logoImage}
              alt="ayda.brand logo"
              fetchPriority="high"
              decoding="async"
              className="w-32 h-32 md:w-36 md:h-36 object-contain mix-blend-screen logo-glow"
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="anim-hero-title">
              <h1 className="font-headline text-brand-title text-on-dark uppercase brand-glow">
                {HERO_DATA.brandName}
              </h1>
            </div>
            <p className="font-body text-body-sm text-on-dark/85 tracking-wide anim-hero-desc">
              {HERO_DATA.tagline}
            </p>
          </div>

          <a
            href="#categories"
            className="mt-3 inline-flex items-center justify-center gap-2 bg-card text-ink font-body text-label-md px-7 py-3.5 rounded-full shadow-card hover:bg-tint transition-colors anim-hero-cta anim-tap"
          >
            <span>{HERO_DATA.ctaLabel}</span>
            <span className="material-symbols-outlined text-[18px] anim-hero-arrow" aria-hidden="true">
              arrow_downward
            </span>
          </a>
        </div>
      </section>

      {/* SECTIONS BELOW THE HERO */}
      <main className="flex-1 w-full max-w-md md:max-w-4xl lg:max-w-6xl mx-auto flex flex-col gap-10 py-8 bg-canvas">
        {/* 1. Shop by Category */}
        <section id="categories" className="flex flex-col gap-4">
          <div data-anim="fade-up" className="flex items-baseline justify-between px-4">
            <h2 className="font-headline text-heading-lg text-ink">
              Shop by Category
            </h2>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="font-body text-label-md text-muted hover:text-ink transition-colors"
            >
              View all
            </button>
          </div>

          <div className="flex items-start gap-3 overflow-x-auto no-scrollbar px-4 md:grid md:grid-cols-4 md:gap-4">
            {CATEGORIES.map((category, idx) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  data-anim={idx % 2 === 0 ? 'fade-up' : 'scale-up'}
                  data-anim-delay={`${idx * 90}ms`}
                  onClick={() =>
                    setActiveCategory((prev) =>
                      prev === category.id ? 'all' : category.id
                    )
                  }
                  className="flex flex-col gap-2 w-32 md:w-full shrink-0 text-left group anim-tap"
                >
                  <div
                    className={`aspect-[4/5] w-full rounded-card overflow-hidden shadow-media bg-tint transition-all ${
                      isActive ? 'ring-2 ring-ink ring-offset-2 ring-offset-canvas' : ''
                    }`}
                  >
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <span
                    className={`font-body text-title-sm text-center w-full ${
                      isActive ? 'text-accent font-semibold' : 'text-ink'
                    }`}
                  >
                    {category.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Filter / Search Banner */}
        {(activeCategory !== 'all' || searchQuery.trim() !== '') && (
          <div className="px-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {activeCategory !== 'all' && (
                <span className="inline-flex items-center gap-1.5 bg-ink text-on-dark font-body text-label-xs px-3 py-1.5 rounded-full capitalize">
                  {activeCategory}
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    aria-label="Clear category filter"
                    className="hover:opacity-75"
                  >
                    ×
                  </button>
                </span>
              )}
              {searchQuery.trim() !== '' && (
                <span className="inline-flex items-center gap-1.5 bg-card border border-border-subtle text-ink font-body text-label-xs px-3 py-1.5 rounded-full">
                  Search: &ldquo;{searchQuery}&rdquo;
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="hover:text-accent"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
            <span className="font-body text-body-sm text-muted tabular-nums">
              {filteredProducts.length} pieces
            </span>
          </div>
        )}

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <section className="px-4 py-10 text-center flex flex-col items-center gap-3">
            <p className="font-headline text-heading-md text-ink">
              No pieces match your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="bg-ink text-on-dark font-body text-label-md px-6 py-2.5 rounded-full"
            >
              Reset Filters
            </button>
          </section>
        )}

        {/* 2. Best Sellers */}
        <div id="catalog-section" className="flex flex-col gap-10">
          {bestSellers.length > 0 && (
            <section id="best-sellers" className="px-4 flex flex-col gap-4">
              <div data-anim="fade-up" className="flex items-baseline justify-between">
                <h2 className="font-headline text-heading-lg text-ink">
                  Best Sellers
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className="font-body text-label-md text-muted hover:text-ink transition-colors"
                >
                  See all
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                {bestSellers.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onSelectProduct={openProduct}
                    isTransitionSource={transitionProductId === product.id}
                    animDirection={idx % 2 === 0 ? 'fade-left' : 'fade-right'}
                    animDelay={`${idx * 90}ms`}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 3. Promotional Banner */}
          <section id="autumn-archive" className="px-4">
            <div
              data-anim="scale-soft"
              className="rounded-card overflow-hidden shadow-card bg-tint border border-border-subtle flex flex-col"
            >
              <div className="relative aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden">
                <img
                  src={PROMO_BANNER.image}
                  alt={PROMO_BANNER.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-3.5 md:bottom-6 right-4 md:right-8 left-4 flex flex-col items-end text-right gap-0.5">
                  <h3 className="font-headline text-heading-md md:text-heading-lg text-white leading-tight">
                    {PROMO_BANNER.title}
                  </h3>
                  <p className="font-body text-body-sm md:text-body-md text-white/85">
                    {PROMO_BANNER.subtitle}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 4. New Arrivals */}
          {newArrivals.length > 0 && (
            <section id="new-arrivals" className="px-4 flex flex-col gap-4">
              <div data-anim="fade-up" className="flex items-baseline justify-between">
                <h2 className="font-headline text-heading-lg text-ink">
                  New Arrivals
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className="font-body text-label-md text-muted hover:text-ink transition-colors"
                >
                  See all
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                {newArrivals.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onSelectProduct={openProduct}
                    isTransitionSource={transitionProductId === product.id}
                    animDirection={idx % 2 === 0 ? 'fade-left' : 'fade-right'}
                    animDelay={`${idx * 90}ms`}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* 5. Simple Trust Strip */}
        <section className="px-4">
          <div className="bg-card border border-border-subtle rounded-card shadow-card p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {TRUST_FEATURES.map((feat, idx) => (
              <div
                key={feat.title}
                data-anim="fade-up"
                data-anim-delay={`${idx * 100}ms`}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-tint flex items-center justify-center text-ink shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {feat.icon}
                  </span>
                </div>
                <div>
                  <h3 className="font-body text-title-sm text-ink">
                    {feat.title}
                  </h3>
                  <p className="font-body text-body-sm text-muted">
                    {feat.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 6. Clean Footer */}
      <footer className="bg-card border-t border-border-subtle">
        <div className="w-full max-w-md md:max-w-4xl lg:max-w-6xl mx-auto px-4 py-8 flex flex-col gap-8">
          <div data-anim="fade-in" data-anim-delay="0ms" className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src={HERO_DATA.logoImage}
                alt="ayda.brand logo"
                className="w-8 h-8 object-contain mix-blend-multiply"
              />
              <span className="font-headline text-heading-md text-ink tracking-wider uppercase">
                ayda.brand
              </span>
            </div>
            <p className="font-body text-body-sm text-muted">
              Contemporary wardrobe essentials crafted with quiet confidence.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div data-anim="fade-in" data-anim-delay="100ms" className="flex flex-col gap-2.5">
              <h3 className="font-body text-label-md text-ink">Shop</h3>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-muted">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('women');
                      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-ink"
                  >
                    Women
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('men');
                      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-ink"
                  >
                    Men
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('kids');
                      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-ink"
                  >
                    Kids
                  </button>
                </li>
                <li>
                  <a href="#new-arrivals" className="hover:text-ink">
                    New Arrivals
                  </a>
                </li>
              </ul>
            </div>

            <div data-anim="fade-in" data-anim-delay="200ms" className="flex flex-col gap-2.5">
              <h3 className="font-body text-label-md text-ink">
                Customer Care
              </h3>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-muted">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Free express delivery on orders over 10,000 DA')
                    }
                    className="hover:text-ink text-left"
                  >
                    Shipping &amp; Delivery
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('30-day complimentary pickup & instant exchange')
                    }
                    className="hover:text-ink text-left"
                  >
                    Returns &amp; Exchanges
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('True-to-size Mediterranean & EU tailoring (XS–XL)')
                    }
                    className="hover:text-ink text-left"
                  >
                    Size Guide
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Algiers Studio · contact@ayda.brand')
                    }
                    className="hover:text-ink text-left"
                  >
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
            <span className="font-body text-body-sm text-muted">
              © 2026 ayda.brand
            </span>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share"
              className="w-9 h-9 rounded-full bg-tint flex items-center justify-center text-ink hover:bg-border-subtle transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                share
              </span>
            </button>
          </div>
        </div>
      </footer>
        </div>
      )}

      {/* Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={() => setCartItems([])}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        items={wishlistedProducts}
        onClose={() => setIsWishlistOpen(false)}
        onRemove={toggleWishlist}
        onSelectProduct={openProduct}
      />

      <MenuDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onSelectProduct={openProduct}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Info Toast */}
      {infoToast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-ink text-on-dark font-body text-body-sm px-4 py-2.5 rounded-full shadow-card anim-toast-in">
          {infoToast}
        </div>
      )}
    </>
  );
}
