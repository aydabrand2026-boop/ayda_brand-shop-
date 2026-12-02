/**
 * Initializes scroll-triggered reveal animations and header scroll state.
 * Animates each element once when entering the viewport.
 */
export function initScrollAnimations(skipVisibleCheck = false) {
  if (typeof window === 'undefined') return () => {};

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animatedEls = Array.from(document.querySelectorAll('[data-anim]'));

  if (prefersReduced || !('IntersectionObserver' in window)) {
    animatedEls.forEach((el) => el.classList.add('is-visible'));
    return () => {};
  }

  if (skipVisibleCheck) {
    const viewBottom = window.scrollY + window.innerHeight;
    animatedEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top + window.scrollY <= viewBottom) {
        el.classList.add('is-visible');
      }
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = el.getAttribute('data-anim-delay');
        if (delay) {
          el.style.transitionDelay = delay;
        }
        el.classList.add('is-visible');
        observer.unobserve(el);
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -36px 0px',
    }
  );

  animatedEls.forEach((el) => {
    if (!el.classList.contains('is-visible')) {
      observer.observe(el);
    }
  });

  const header = document.querySelector('.anim-header-scroll');
  const hero = document.querySelector('[data-hero-section]');
  const onScroll = () => {
    if (!header) return;
    const isOverLight = hero
      ? hero.getBoundingClientRect().bottom <= 56
      : window.scrollY > 24;
    if (isOverLight) {
      header.classList.add('is-over-light');
    } else {
      header.classList.remove('is-over-light');
    }
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', onScroll);
  };
}

/**
 * Curved flying product image animation toward the header cart icon.
 * Cleans up the temporary element automatically on completion.
 */
export function flyToCart(sourceImgEl, targetCartEl, onArrive) {
  if (typeof window === 'undefined') {
    onArrive?.();
    return;
  }

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !sourceImgEl || !targetCartEl) {
    onArrive?.();
    return;
  }

  const srcRect = sourceImgEl.getBoundingClientRect();
  const dstRect = targetCartEl.getBoundingClientRect();
  if (!srcRect.width || !dstRect.width) {
    onArrive?.();
    return;
  }

  const clone = document.createElement('img');
  clone.src = sourceImgEl.src;
  clone.alt = '';
  clone.style.position = 'fixed';
  clone.style.left = `${srcRect.left}px`;
  clone.style.top = `${srcRect.top}px`;
  clone.style.width = `${srcRect.width}px`;
  clone.style.height = `${srcRect.height}px`;
  clone.style.objectFit = 'cover';
  clone.style.borderRadius = '16px';
  clone.style.zIndex = '9999';
  clone.style.pointerEvents = 'none';
  clone.style.boxShadow = '0 8px 24px rgba(0,0,0,0.18)';
  document.body.appendChild(clone);

  const startX = srcRect.left + srcRect.width / 2;
  const startY = srcRect.top + srcRect.height / 2;
  const endX = dstRect.left + dstRect.width / 2;
  const endY = dstRect.top + dstRect.height / 2;
  const dx = endX - startX;
  const dy = endY - startY;

  const anim = clone.animate(
    [
      { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 0.95 },
      {
        transform: `translate3d(${dx * 0.45}px, ${dy * 0.45 - 64}px, 0) scale(0.45)`,
        opacity: 0.9,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.12)`,
        opacity: 0.15,
      },
    ],
    {
      duration: 520,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    }
  );

  anim.onfinish = () => {
    clone.remove();
    onArrive?.();
  };
}

const SPARKLE_VECTORS = [
  { tx: '-18px', ty: '-22px' },
  { tx: '18px', ty: '-22px' },
  { tx: '-24px', ty: '2px' },
  { tx: '24px', ty: '2px' },
  { tx: '-12px', ty: '20px' },
  { tx: '12px', ty: '20px' },
];

/**
 * Spawns temporary heart sparkle particles at the button's viewport position
 * on document.body so overflow:hidden containers never clip them.
 */
export function spawnHeartSparkles(buttonEl) {
  if (typeof window === 'undefined' || !buttonEl) return;
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const rect = buttonEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = `${cx}px`;
  container.style.top = `${cy}px`;
  container.style.width = '0px';
  container.style.height = '0px';
  container.style.zIndex = '9999';
  container.style.pointerEvents = 'none';

  SPARKLE_VECTORS.forEach(({ tx, ty }) => {
    const sp = document.createElement('span');
    sp.textContent = '♥';
    sp.className = 'anim-sparkle text-accent text-[11px]';
    sp.style.left = '-5px';
    sp.style.top = '-7px';
    sp.style.setProperty('--tx', tx);
    sp.style.setProperty('--ty', ty);
    container.appendChild(sp);
  });

  document.body.appendChild(container);
  setTimeout(() => {
    container.remove();
  }, 520);
}

/**
 * FLIP fallback for browsers without document.startViewTransition.
 */
export function runFlipExpand(fromRect, toSelector) {
  if (typeof window === 'undefined' || !fromRect) return;
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  requestAnimationFrame(() => {
    const toEl = document.querySelector(toSelector);
    if (!toEl) return;
    const toRect = toEl.getBoundingClientRect();
    if (!toRect.width || !toRect.height) return;

    const dx = fromRect.left - toRect.left;
    const dy = fromRect.top - toRect.top;
    const sx = fromRect.width / toRect.width;
    const sy = fromRect.height / toRect.height;

    toEl.style.transformOrigin = 'top left';
    const anim = toEl.animate(
      [
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
      ],
      {
        duration: 400,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
    anim.onfinish = () => {
      toEl.style.transformOrigin = '';
    };
  });
}
