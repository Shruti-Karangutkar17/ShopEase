'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Package, Truck, RotateCcw, XCircle } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { SafeImage } from '@/components/SafeImage';
import { formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function OrdersPage() {
  const { orders, user, cancelCustomerOrder } = useStore();

  const myOrders = useMemo(() => {
    if (!user) return orders.slice(0, 5);
    const mine = orders.filter((o) => o.userId === user.uid || o.customerEmail === user.email);
    return mine.length > 0 ? mine : orders.slice(0, 3);
  }, [orders, user]);

  return (
    <CustomerShell>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">My Orders</h1>
            <p className="text-xs text-slate-500 mt-1">
              {user
                ? `Orders for ${user.name}`
                : 'Showing recent demo orders — sign in to manage your personal order history'}
            </p>
          </div>
          <Link href="/track" className="text-xs font-semibold text-blue-600 hover:underline">
            Track by ID
          </Link>
        </div>

        <div className="space-y-4">
          {myOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <span className="text-slate-500 block">Order ID</span>
                    <span className="font-mono-num font-bold text-sm">{order.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Tracking #</span>
                    <span className="font-mono-num font-semibold">{order.trackingNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Placed On</span>
                    <span className="font-medium tabular-nums">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Total</span>
                    <span className="font-bold tabular-nums">{formatINR(order.total)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      order.status === 'Delivered'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : order.status === 'Cancelled'
                        ? 'text-rose-600'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {order.items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                      <SafeImage src={item.image} alt={item.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-sm font-semibold hover:text-blue-600 truncate block"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Qty {item.quantity} · {formatINR(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                <span className="text-slate-500">
                  Ship to: {order.shippingAddress.recipientName}, {order.shippingAddress.city} (
                  {order.paymentMethod})
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/track?order=${encodeURIComponent(order.id)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Track Order
                  </Link>
                  <Link
                    href={`/returns?order=${encodeURIComponent(order.id)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Return / Replace
                  </Link>
                  {['Confirmed', 'Processing'].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => void cancelCustomerOrder(order.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {myOrders.length === 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Package className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold">
                {user ? 'No orders placed yet' : 'Sign in to view your order history'}
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {user
                  ? 'Explore our catalog and complete a demo checkout to track deliveries here.'
                  : 'Customer orders and tracking details are private. Sign in with your account or place a guest demo order.'}
              </p>
              <div className="flex items-center justify-center gap-3 pt-1">
                {!user && (
                  <Link
                    href="/auth/login"
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    Customer Sign In
                  </Link>
                )}
                <Link
                  href="/products"
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Browse Products
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </CustomerShell>
  );
}
