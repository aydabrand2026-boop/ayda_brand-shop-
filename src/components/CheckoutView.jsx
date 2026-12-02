import { useEffect, useState } from 'react';
import { ALGERIA_WILAYAS, formatPriceDA } from '../data/catalog';

const DELIVERY_OPTIONS = [
  {
    id: 'home',
    icon: 'local_shipping',
    title: 'Home Delivery',
    subtitle: '24–48h express courier',
    fee: 600,
  },
  {
    id: 'desk',
    icon: 'storefront',
    title: 'Stop Desk Pickup',
    subtitle: 'Collect from local relay office',
    fee: 400,
  },
];

const PAYMENT_OPTIONS = [
  {
    id: 'cod',
    icon: 'payments',
    title: 'Cash on Delivery',
    subtitle: 'Pay in DA when your order arrives',
  },
  {
    id: 'card',
    icon: 'credit_card',
    title: 'CIB / Edahabia Card',
    subtitle: 'Instant encrypted online payment',
  },
];

export default function CheckoutView({
  items,
  onBack,
  onOrderComplete,
}) {
  const [deliveryId, setDeliveryId] = useState('home');
  const [paymentId, setPaymentId] = useState('cod');
  const [orderRef, setOrderRef] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    wilaya: ALGERIA_WILAYAS[0],
    address: '',
    notes: '',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const selectedDelivery =
    DELIVERY_OPTIONS.find((opt) => opt.id === deliveryId) || DELIVERY_OPTIONS[0];
  const deliveryFee = selectedDelivery.fee;
  const total = subtotal + deliveryFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    const ref = `AYD-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);
    onOrderComplete();
  };

  if (orderRef) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas">
        <header className="sticky top-0 z-30 bg-canvas border-b border-border-subtle">
          <div className="max-w-md md:max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="w-10 h-10" aria-hidden="true" />
            <h1 className="font-headline text-heading-md text-ink">
              Order Confirmed
            </h1>
            <div className="w-10 h-10" aria-hidden="true" />
          </div>
        </header>

        <main className="flex-1 w-full max-w-md md:max-w-2xl mx-auto px-4 py-12 flex flex-col items-center justify-center text-center gap-5 anim-stagger-item">
          <div className="w-16 h-16 rounded-full bg-accent/15 text-accent flex items-center justify-center">
            <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
              check_circle
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-headline text-heading-lg text-ink">
              Thank you, {form.fullName || 'Guest'}
            </h2>
            <p className="font-body text-body-md text-muted">
              Your order has been received and is being prepared in our Algiers studio.
            </p>
          </div>
          <div className="bg-card border border-border-subtle rounded-card shadow-card p-4 w-full flex flex-col gap-1">
            <span className="font-body text-body-sm text-muted">
              Order Reference
            </span>
            <span className="font-mono text-title-sm text-ink">{orderRef}</span>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="mt-2 bg-ink text-on-dark font-body text-label-md px-8 py-3.5 rounded-full shadow-card hover:opacity-90 transition-opacity anim-tap"
          >
            Continue Shopping
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      {/* Contextual Top Header */}
      <header className="sticky top-0 z-30 bg-canvas border-b border-border-subtle">
        <div className="max-w-md md:max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to bag"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-card border border-border-subtle text-ink hover:bg-tint transition-colors anim-tap"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <h1 className="font-headline text-heading-md text-ink">Checkout</h1>

          <div className="w-10 h-10" aria-hidden="true" />
        </div>
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-2xl mx-auto flex flex-col gap-5 px-4 pt-4 pb-10">
        {/* 1. Customer & Shipping Information */}
        <section className="bg-card border border-border-subtle rounded-card shadow-card p-4 flex flex-col gap-4 anim-stagger-item">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-heading-md text-ink">
              Shipping Information
            </h2>
            <span className="font-body text-body-sm text-muted">Required</span>
          </div>

          <form id="checkoutForm" onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fullName" className="font-body text-label-md text-ink">
                Full Name
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                >
                  person
                </span>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Amira Benali"
                  className="w-full rounded-btn border border-border-subtle bg-canvas pl-10 pr-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className="font-body text-label-md text-ink">
                Phone Number
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                >
                  call
                </span>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="0550 12 34 56"
                  className="w-full rounded-btn border border-border-subtle bg-canvas pl-10 pr-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-muted focus:border-ink focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="wilaya" className="font-body text-label-md text-ink">
                Wilaya
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                >
                  map
                </span>
                <select
                  id="wilaya"
                  value={form.wilaya}
                  onChange={(e) => setForm({ ...form, wilaya: e.target.value })}
                  className="w-full rounded-btn border border-border-subtle bg-canvas pl-10 pr-3.5 py-2.5 font-body text-body-md text-ink focus:border-ink focus:outline-none"
                >
                  {ALGERIA_WILAYAS.map((w) => (
                    <option key={w} value={w}>
                      {w.replace(' - ', ' · ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="address" className="font-body text-label-md text-ink">
                Delivery Address
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <input
                  id="address"
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, building, or nearest landmark"
                  className="w-full rounded-btn border border-border-subtle bg-canvas pl-10 pr-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="notes" className="font-body text-label-md text-ink">
                Order Note <span className="font-normal text-muted">(Optional)</span>
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                >
                  edit_note
                </span>
                <input
                  id="notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Preferred delivery time..."
                  className="w-full rounded-btn border border-border-subtle bg-canvas pl-10 pr-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-muted focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </form>
        </section>

        {/* 2. Delivery Method */}
        <section
          style={{ animationDelay: '100ms' }}
          className="bg-card border border-border-subtle rounded-card shadow-card p-4 flex flex-col gap-3 anim-stagger-item"
        >
          <h2 className="font-headline text-heading-md text-ink">
            Delivery Method
          </h2>

          <div className="flex flex-col gap-2.5">
            {DELIVERY_OPTIONS.map((opt) => {
              const active = deliveryId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliveryId(opt.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-btn border text-left transition-colors ${
                    active
                      ? 'border-ink bg-tint'
                      : 'border-border-subtle bg-canvas hover:bg-tint'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="material-symbols-outlined text-[20px] text-ink"
                      aria-hidden="true"
                    >
                      {opt.icon}
                    </span>
                    <div>
                      <p className="font-body text-title-sm text-ink">
                        {opt.title}
                      </p>
                      <p className="font-body text-body-sm text-muted">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-body text-label-md text-ink tabular-nums">
                    {formatPriceDA(opt.fee)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Payment Method */}
        <section
          style={{ animationDelay: '200ms' }}
          className="bg-card border border-border-subtle rounded-card shadow-card p-4 flex flex-col gap-3 anim-stagger-item"
        >
          <h2 className="font-headline text-heading-md text-ink">
            Payment Method
          </h2>

          <div className="flex flex-col gap-2.5">
            {PAYMENT_OPTIONS.map((opt) => {
              const active = paymentId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentId(opt.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-btn border text-left transition-colors ${
                    active
                      ? 'border-ink bg-tint'
                      : 'border-border-subtle bg-canvas hover:bg-tint'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="material-symbols-outlined text-[20px] text-ink"
                      aria-hidden="true"
                    >
                      {opt.icon}
                    </span>
                    <div>
                      <p className="font-body text-title-sm text-ink">
                        {opt.title}
                      </p>
                      <p className="font-body text-body-sm text-muted">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      active ? 'text-ink' : 'text-muted'
                    }`}
                    aria-hidden="true"
                  >
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Price Breakdown & Confirm Order */}
        <section
          style={{ animationDelay: '300ms' }}
          className="bg-card border border-border-subtle rounded-card shadow-card p-4 flex flex-col gap-3 anim-stagger-item"
        >
          <div className="flex items-center justify-between font-body text-body-md text-muted">
            <span>Subtotal</span>
            <span className="text-ink tabular-nums">
              {formatPriceDA(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between font-body text-body-md text-muted">
            <span>Delivery</span>
            <span key={`del-${deliveryFee}`} className="text-ink tabular-nums anim-price-pop">
              {formatPriceDA(deliveryFee)}
            </span>
          </div>
          <div className="border-t border-border-subtle pt-3 flex items-center justify-between">
            <span className="font-headline text-heading-md text-ink">Total</span>
            <span
              key={`tot-${total}`}
              className="font-body text-[20px] font-bold text-ink tabular-nums anim-price-pop"
            >
              {formatPriceDA(total)}
            </span>
          </div>
        </section>

        <div
          style={{ animationDelay: '360ms' }}
          className="flex flex-col gap-2.5 pt-1 anim-stagger-item"
        >
          <button
            type="submit"
            form="checkoutForm"
            className="w-full inline-flex items-center justify-center gap-2 bg-ink text-on-dark font-body text-label-md py-4 px-6 rounded-full shadow-card hover:opacity-90 transition-opacity anim-tap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              check_circle
            </span>
            <span>Confirm Order · {formatPriceDA(total)}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
