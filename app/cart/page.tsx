'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2, Bookmark, ShoppingBag, Tag, CheckCircle2, MapPin, Shield } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { SafeImage } from '@/components/SafeImage';
import { formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import type { Address } from '@/types/shopease';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    savedForLater,
    products,
    coupons,
    appliedCoupon,
    homepageSettings,
    activeCustomerProfile,
    updateCartQty,
    removeFromCart,
    saveForLater,
    moveToCart,
    applyCoupon,
    placeOrder,
    user,
  } = useStore();

  const [couponInput, setCouponInput] = useState(appliedCoupon);
  const [couponFeedback, setCouponFeedback] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const savedAddresses = activeCustomerProfile?.addresses || [];
  const [selectedAddrId, setSelectedAddrId] = useState<string>(
    savedAddresses[0]?.id || 'new'
  );
  const [newAddress, setNewAddress] = useState<Address>({
    id: 'addr-new',
    label: 'Home',
    recipientName: user?.name || '',
    phone: user?.mobile || '',
    line1: '',
    line2: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
  });
  const [paymentMethod, setPaymentMethod] = useState('UPI Instant (Demo)');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');

  const cartLines = useMemo(
    () =>
      cart
        .map((c) => {
          const product = products.find((p) => p.id === c.productId);
          return product ? { ...c, product } : null;
        })
        .filter(Boolean) as Array<{ productId: string; quantity: number; product: (typeof products)[0] }>,
    [cart, products]
  );

  const savedLines = useMemo(
    () =>
      savedForLater
        .map((c) => {
          const product = products.find((p) => p.id === c.productId);
          return product ? { ...c, product } : null;
        })
        .filter(Boolean) as Array<{ productId: string; quantity: number; product: (typeof products)[0] }>,
    [savedForLater, products]
  );

  const subtotal = useMemo(
    () => cartLines.reduce((s, l) => s + l.product.sellingPrice * l.quantity, 0),
    [cartLines]
  );

  const discount = useMemo(() => {
    const c = coupons.find((x) => x.code === appliedCoupon && x.active);
    if (!c || subtotal < c.minOrderAmount) return 0;
    return c.discountType === 'percent'
      ? Math.min(c.maxDiscount || Infinity, Math.round((subtotal * c.discountValue) / 100))
      : c.discountValue;
  }, [coupons, appliedCoupon, subtotal]);

  const deliveryCharge =
    subtotal === 0 || subtotal >= homepageSettings.freeDeliveryThreshold
      ? 0
      : homepageSettings.deliveryFee;

  const finalTotal = Math.max(0, subtotal - discount + deliveryCharge);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res.message);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');
    const chosenAddr =
      selectedAddrId !== 'new'
        ? savedAddresses.find((a) => a.id === selectedAddrId) || newAddress
        : newAddress;

    if (!chosenAddr.recipientName.trim() || !chosenAddr.line1.trim() || !chosenAddr.pincode.trim()) {
      setOrderError('Please fill in recipient name, street address, and pincode.');
      return;
    }

    setPlacingOrder(true);
    const res = await placeOrder({ address: chosenAddr, paymentMethod });
    setPlacingOrder(false);
    if (!res.ok) {
      setOrderError(res.error || 'Checkout failed.');
      return;
    }
    router.push(`/track?order=${encodeURIComponent(res.order!.id)}`);
  };

  return (
    <CustomerShell>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-10">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">Shopping Cart</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {cartLines.length} item(s) in cart · Free delivery above{' '}
              {formatINR(homepageSettings.freeDeliveryThreshold)}
            </p>
          </div>
          <Link href="/products" className="text-xs font-semibold text-blue-600 hover:underline">
            Continue Shopping
          </Link>
        </div>

        {cartLines.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto" />
            <h2 className="font-display text-lg font-semibold">Your cart is empty</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Browse curated electronics, apparel, home appliances, and books to add items to your bag.
            </p>
            <Link
              href="/products"
              className="inline-flex px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {cartLines.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-4"
                >
                  <Link
                    href={`/products/${product.id}`}
                    className="w-full sm:w-32 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0"
                  >
                    <SafeImage src={product.images[0]} alt={product.name} />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500">
                          {product.brand} · {product.category}
                        </p>
                        <Link
                          href={`/products/${product.id}`}
                          className="font-display font-semibold text-slate-900 dark:text-white hover:text-blue-600"
                        >
                          {product.name}
                        </Link>
                      </div>
                      <p className="text-base font-bold tabular-nums shrink-0">
                        {formatINR(product.sellingPrice * quantity)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity - 1)}
                          className="w-8 h-8 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          −
                        </button>
                        <span className="w-9 text-center text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity + 1)}
                          className="w-8 h-8 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => saveForLater(product.id)}
                          className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          Save for Later
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Checkout Form when Expanded */}
              {checkoutOpen && (
                <form
                  onSubmit={handlePlaceOrder}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6"
                >
                  <h2 className="font-display text-lg font-bold flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    Delivery Address & Simulated Payment
                  </h2>

                  {savedAddresses.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-500">Saved Addresses</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {savedAddresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => setSelectedAddrId(addr.id)}
                            className={`text-left p-3 rounded-xl border text-xs space-y-1 transition-colors ${
                              selectedAddrId === addr.id
                                ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <p className="font-semibold">
                              {addr.label} · {addr.recipientName}
                            </p>
                            <p className="text-slate-500">
                              {addr.line1}, {addr.city} - {addr.pincode}
                            </p>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setSelectedAddrId('new')}
                          className={`text-left p-3 rounded-xl border text-xs font-semibold flex items-center justify-center ${
                            selectedAddrId === 'new'
                              ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          + Use a New Address
                        </button>
                      </div>
                    </div>
                  )}

                  {(selectedAddrId === 'new' || savedAddresses.length === 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <input
                        type="text"
                        placeholder="Recipient Full Name *"
                        value={newAddress.recipientName}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, recipientName: e.target.value })
                        }
                        required
                        className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                      <input
                        type="tel"
                        placeholder="Mobile Number *"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        required
                        className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                      <input
                        type="text"
                        placeholder="Address Line 1 *"
                        value={newAddress.line1}
                        onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                        required
                        className="sm:col-span-2 h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                      <input
                        type="text"
                        placeholder="City *"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        required
                        className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="State *"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                          required
                          className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                        />
                        <input
                          type="text"
                          placeholder="Pincode *"
                          value={newAddress.pincode}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, pincode: e.target.value })
                          }
                          required
                          className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Simulated Payment Method (Demo Only — No Real Card Details Collected)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {[
                        'UPI Instant (Demo)',
                        'Demo Credit / Debit Card',
                        'Net Banking (Demo)',
                        'Cash on Delivery (Demo)',
                      ].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPaymentMethod(m)}
                          className={`p-3 rounded-xl border text-left font-medium transition-colors ${
                            paymentMethod === m
                              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {orderError && (
                    <p className="text-xs text-rose-600 font-medium">{orderError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={placingOrder}
                    className="w-full h-11 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {placingOrder
                      ? 'Confirming Demo Order...'
                      : `Place Demo Order · ${formatINR(finalTotal)}`}
                  </button>
                </form>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 lg:sticky lg:top-20">
              <h2 className="font-display text-lg font-bold">Order Summary</h2>

              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-blue-600" />
                  Apply Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="e.g. WELCOME10"
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs uppercase"
                  />
                  <button
                    type="submit"
                    className="px-3.5 h-9 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
                  >
                    Apply
                  </button>
                </div>
                {couponFeedback && (
                  <p className="text-xs text-blue-600 dark:text-blue-400">{couponFeedback}</p>
                )}
                <p className="text-[11px] text-slate-500">
                  Available: {coupons.filter((c) => c.active).map((c) => c.code).join(', ')}
                </p>
              </form>

              <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                    <span>Coupon ({appliedCoupon})</span>
                    <span>−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery</span>
                  <span className="font-medium">
                    {deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-base font-bold">
                  <span>Final Total</span>
                  <span>{formatINR(finalTotal)}</span>
                </div>
              </div>

              {!checkoutOpen && (
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="w-full h-11 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  Proceed to Checkout
                </button>
              )}

              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Demo checkout mode: simulated payments & instant tracking IDs.
              </p>
            </div>
          </div>
        )}

        {/* Saved for Later */}
        {savedLines.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-bold">Saved for Later ({savedLines.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {savedLines.map(({ product }) => (
                <div
                  key={product.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                    <SafeImage src={product.images[0]} alt={product.name} />
                  </div>
                  <p className="font-semibold text-sm truncate">{product.name}</p>
                  <p className="text-sm font-bold tabular-nums">{formatINR(product.sellingPrice)}</p>
                  <button
                    type="button"
                    onClick={() => moveToCart(product.id)}
                    className="w-full py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
                  >
                    Move to Cart
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </CustomerShell>
  );
}
