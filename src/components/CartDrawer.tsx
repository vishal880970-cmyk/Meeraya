import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatInr, getFabricById, type Product } from '../data/catalog';
import CraftArtworkSVG from './CraftArtworkSVG';

export interface CartItem {
  key: string;
  product: Product;
  size: string;
  fabricId: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 2999;

export default function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [paymentMode, setPaymentMode] = useState<'cod' | 'upi'>('cod');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [formError, setFormError] = useState('');

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceInr * item.quantity,
    0,
  );
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 149;
  const total = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || phone.trim().length < 10 || !address.trim() || pincode.trim().length < 6) {
      setFormError('Please enter your full name, 10-digit phone, delivery address, and 6-digit PIN code.');
      return;
    }
    setFormError('');
    const code = `MRY-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderRef(code);
    onClearCart();
    setStep('confirmed');
  };

  const handleClose = () => {
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[440px] h-full flex flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-6 py-4 flex items-center justify-between border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-semibold">
              {step === 'bag'
                ? 'Your Bag'
                : step === 'checkout'
                  ? 'Delivery Details'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {step === 'confirmed' ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2
                className="w-12 h-12 mx-auto"
                style={{ color: 'var(--accent)' }}
              />
              <div>
                <p className="font-mono-tabular text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  Order #{orderRef} Confirmed — Preparing Shipment
                </p>
                <h3 className="font-display text-3xl font-semibold mt-1">
                  Dhanyavaad, {customerName}
                </h3>
                <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Your handcrafted Meeraya garments are being steamed and packed at our Jaipur atelier for dispatch to PIN {pincode} ({paymentMode === 'cod' ? 'Cash on Delivery' : 'Prepaid UPI'}).
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag
                className="w-10 h-10 mx-auto"
                style={{ color: 'var(--text-muted)' }}
              />
              <p className="font-display text-2xl font-semibold">
                Your Meeraya bag is empty
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Explore our handcrafted 3D silhouettes, kurtis, and sarees to begin your curation.
              </p>
            </div>
          ) : step === 'bag' ? (
            <>
              {/* Free shipping threshold bar */}
              <div
                className="p-3.5 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <p className="font-medium">
                  {remainingForFreeShipping === 0
                    ? 'Complimentary Express India Delivery unlocked.'
                    : `Add ${formatInr(remainingForFreeShipping)} more for complimentary express delivery.`}
                </p>
                <div
                  className="mt-2 h-1.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--border-subtle)' }}
                >
                  <div
                    className="h-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>

              {/* Line items */}
              <div className="space-y-4">
                {items.map((item) => {
                  const fabric = getFabricById(item.fabricId);
                  return (
                    <div
                      key={item.key}
                      className="flex gap-3.5 pb-4 border-b"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <div
                        className="w-20 h-24 rounded-lg overflow-hidden shrink-0 border"
                        style={{
                          backgroundColor: 'var(--media-backdrop)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        {item.product.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : item.product.svgVariant ? (
                          <CraftArtworkSVG variant={item.product.svgVariant} />
                        ) : null}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold leading-snug">
                              {item.product.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.product.name}`}
                              className="p-1 cursor-pointer"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            Size {item.size} · {fabric.name}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div
                            className="inline-flex items-center border rounded-md"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold tabular-nums">
                            {formatInr(item.product.priceInr * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <form id="meeraya-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-semibold mb-2">Payment Method</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'cod' as const, label: 'Cash on Delivery (COD)' },
                    { id: 'upi' as const, label: 'UPI / Instant Pay' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMode(opt.id)}
                      className="px-3 py-2.5 rounded-lg text-xs font-medium border cursor-pointer"
                      style={{
                        backgroundColor:
                          paymentMode === opt.id ? 'var(--accent)' : 'var(--bg-surface)',
                        color:
                          paymentMode === opt.id ? 'var(--accent-fg)' : 'var(--text-primary)',
                        borderColor:
                          paymentMode === opt.id ? 'var(--accent)' : 'var(--border-subtle)',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-medium">
                  Full Name
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border text-sm"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </label>

                <label className="block text-xs font-medium">
                  Mobile Number
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border text-sm"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </label>

                <label className="block text-xs font-medium">
                  Street Address &amp; City
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="24 Johari Bazaar Road, Jaipur, Rajasthan"
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border text-sm"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </label>

                <label className="block text-xs font-medium">
                  Postal PIN Code
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="302003"
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border text-sm font-mono-tabular"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </label>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && step !== 'confirmed' && (
          <div
            className="p-6 border-t space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span className="tabular-nums">{formatInr(subtotal)}</span>
              </div>
              <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>Express Shipping</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Complimentary' : formatInr(shippingFee)}
                </span>
              </div>
              <div
                className="flex justify-between text-base font-semibold pt-2 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span>Total Payable</span>
                <span className="tabular-nums">{formatInr(total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="py-3 rounded-lg text-xs font-medium border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  Back to Bag
                </button>
                <button
                  type="submit"
                  form="meeraya-checkout-form"
                  className="py-3 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  Place Order ({formatInr(total)})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
