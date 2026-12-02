import { useEffect, useState } from 'react';
import { ALGERIA_WILAYAS, formatPriceDA } from '../data/catalog';

const CLOSE_MS = 220;

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onProceedToCheckout,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const [removingKeys, setRemovingKeys] = useState([]);
  const [qtyPopKey, setQtyPopKey] = useState('');
  const [step, setStep] = useState('bag'); // 'bag' | 'checkout' | 'success'
  const [orderRef, setOrderRef] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    wilaya: ALGERIA_WILAYAS[0],
    address: '',
    payment: 'cod',
  });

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

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal;

  const requestClose = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      setRendered(false);
      setClosing(false);
      if (step === 'success') {
        setStep('bag');
      }
      onClose();
    }, CLOSE_MS);
  };

  const handleRemoveItem = (item) => {
    const key = `${item.id}-${item.color}-${item.size}`;
    setRemovingKeys((prev) => [...prev, key]);
    setTimeout(() => {
      onRemove(item);
      setRemovingKeys((prev) => prev.filter((k) => k !== key));
    }, 220);
  };

  const handleQtyChange = (item, delta) => {
    const key = `${item.id}-${item.color}-${item.size}`;
    setQtyPopKey(key);
    onUpdateQty(item, delta);
    setTimeout(() => setQtyPopKey(''), 300);
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const ref = `AYD-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);
    onClearCart();
    setStep('success');
  };

  const summaryDelay = `${Math.min(items.length, 6) * 200 + 80}ms`;

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[2px] ${
        closing ? 'anim-backdrop-out pointer-events-none' : 'anim-backdrop-in'
      }`}
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className={`w-full max-w-md bg-canvas h-full flex flex-col shadow-card border-l border-border-subtle ${
          closing ? 'anim-drawer-right-out' : 'anim-drawer-right-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-card border-b border-border-subtle anim-stagger-item">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to bag"
                className="w-8 h-8 rounded-full hover:bg-tint flex items-center justify-center text-ink anim-tap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            )}
            <h2 className="font-headline text-heading-md text-ink">
              {step === 'bag'
                ? 'Shopping Bag'
                : step === 'checkout'
                  ? 'Express Checkout'
                  : 'Order Confirmed'}
            </h2>
            {step === 'bag' && (
              <span className="font-body text-label-xs bg-tint text-ink px-2 py-0.5 rounded-full tabular-nums">
                {items.reduce((s, i) => s + i.qty, 0)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full hover:bg-tint flex items-center justify-center text-ink transition-colors anim-tap"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {step === 'success' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-4 anim-stagger-item">
              <div className="w-14 h-14 rounded-full bg-accent/15 text-accent flex items-center justify-center">
                <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                  check_circle
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-heading-lg text-ink">
                  Thank you, {form.fullName || 'Guest'}
                </h3>
                <p className="font-body text-body-sm text-muted">
                  Your order has been received and is being prepared in our Algiers studio.
                </p>
              </div>
              <div className="bg-card border border-border-subtle rounded-card px-4 py-3 w-full">
                <span className="font-body text-body-sm text-muted block">
                  Order Reference
                </span>
                <span className="font-mono text-title-sm text-ink">{orderRef}</span>
              </div>
              <button
                type="button"
                onClick={requestClose}
                className="mt-2 bg-ink text-on-dark font-body text-label-md px-7 py-3 rounded-full hover:opacity-90 transition-opacity anim-tap"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-3 anim-stagger-item">
              <div className="w-12 h-12 rounded-full bg-tint flex items-center justify-center text-muted">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  shopping_bag
                </span>
              </div>
              <p className="font-headline text-heading-md text-ink">
                Your bag is empty
              </p>
              <p className="font-body text-body-sm text-muted">
                Explore our contemporary essentials and add pieces to your bag.
              </p>
            </div>
          ) : step === 'bag' ? (
            items.map((item, idx) => {
              const key = `${item.id}-${item.color}-${item.size}`;
              const isRemoving = removingKeys.includes(key);
              const isQtyPopping = qtyPopKey === key;
              return (
                <div
                  key={key}
                  style={{ animationDelay: `${idx * 200}ms` }}
                  className={`bg-card border border-border-subtle rounded-card p-3 flex gap-3 shadow-media anim-stagger-item ${
                    isRemoving ? 'anim-item-removing' : ''
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 rounded-media object-cover object-top bg-tint shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-headline text-title-sm text-ink truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item)}
                          aria-label="Remove item"
                          className="text-muted hover:text-accent transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                      <p className="font-body text-body-sm text-muted">
                        {item.color} · {item.size}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-border-subtle rounded-full bg-canvas">
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-ink hover:bg-tint rounded-full anim-tap"
                        >
                          -
                        </button>
                        <span
                          key={`${key}-qty-${item.qty}`}
                          className={`px-2.5 font-body text-label-md text-ink tabular-nums ${
                            isQtyPopping ? 'anim-badge-pop' : ''
                          }`}
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-ink hover:bg-tint rounded-full anim-tap"
                        >
                          +
                        </button>
                      </div>

                      <span
                        key={`${key}-price-${item.qty}`}
                        className="font-body text-label-md text-ink tabular-nums anim-price-pop"
                      >
                        {formatPriceDA(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-3.5 anim-stagger-item">
              <div className="bg-card border border-border-subtle rounded-card p-4 flex flex-col gap-3">
                <h3 className="font-body text-title-sm text-ink">
                  Delivery Details
                </h3>

                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-muted">Full Name</span>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="e.g. Amina Benali"
                    className="rounded-btn border border-border-subtle bg-canvas px-3 py-2.5 font-body text-body-md text-ink focus:outline-none focus:border-ink"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-muted">Phone Number</span>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0550 12 34 56"
                    className="rounded-btn border border-border-subtle bg-canvas px-3 py-2.5 font-body text-body-md text-ink focus:outline-none focus:border-ink"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-muted">Wilaya</span>
                  <select
                    value={form.wilaya}
                    onChange={(e) => setForm({ ...form, wilaya: e.target.value })}
                    className="rounded-btn border border-border-subtle bg-canvas px-3 py-2.5 font-body text-body-md text-ink focus:outline-none focus:border-ink"
                  >
                    {ALGERIA_WILAYAS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-muted">Street Address</span>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Commune, street & building"
                    className="rounded-btn border border-border-subtle bg-canvas px-3 py-2.5 font-body text-body-md text-ink focus:outline-none focus:border-ink"
                  />
                </label>
              </div>

              <div className="bg-card border border-border-subtle rounded-card p-4 flex flex-col gap-2.5">
                <h3 className="font-body text-title-sm text-ink">
                  Payment Method
                </h3>
                <label className="flex items-center gap-3 p-2.5 rounded-btn border border-border-subtle cursor-pointer hover:bg-tint/50">
                  <input
                    type="radio"
                    name="payment"
                    checked={form.payment === 'cod'}
                    onChange={() => setForm({ ...form, payment: 'cod' })}
                    className="accent-ink"
                  />
                  <span className="font-body text-body-md text-ink">
                    Cash on Delivery (Paiement à la livraison)
                  </span>
                </label>
                <label className="flex items-center gap-3 p-2.5 rounded-btn border border-border-subtle cursor-pointer hover:bg-tint/50">
                  <input
                    type="radio"
                    name="payment"
                    checked={form.payment === 'card'}
                    onChange={() => setForm({ ...form, payment: 'card' })}
                    className="accent-ink"
                  />
                  <span className="font-body text-body-md text-ink">
                    CIB / Edahabia Card
                  </span>
                </label>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && step !== 'success' && (
          <div
            style={{ animationDelay: step === 'bag' ? summaryDelay : '0ms' }}
            className="p-4 bg-card border-t border-border-subtle flex flex-col gap-3 anim-stagger-item"
          >
            <div className="flex justify-between font-body text-title-sm text-ink">
              <span>Total</span>
              <span key={`total-${total}`} className="tabular-nums anim-price-pop">
                {formatPriceDA(total)}
              </span>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => {
                  if (onProceedToCheckout) {
                    requestClose();
                    setTimeout(() => onProceedToCheckout(), CLOSE_MS);
                  } else {
                    setStep('checkout');
                  }
                }}
                className="w-full bg-ink text-on-dark font-body text-label-md py-3.5 rounded-full hover:opacity-90 transition-opacity anim-tap"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full bg-accent text-on-dark font-body text-label-md py-3.5 rounded-full hover:opacity-90 transition-opacity anim-tap"
              >
                Confirm Order · {formatPriceDA(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
