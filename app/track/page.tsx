'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, Truck, MapPin, Search } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { SafeImage } from '@/components/SafeImage';
import { useStore } from '@/context/StoreContext';
import { subscribeToOrderTracking } from '@/lib/firestore-sync';
import type { OrderStage, TrackingRecord } from '@/types/shopease';

const PIPELINE: OrderStage[] = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

function TrackContent() {
  const searchParams = useSearchParams();
  const initialOrderParam = searchParams.get('order') || '';
  const { orders, tracking, firebaseUser } = useStore();

  const [lookup, setLookup] = useState(initialOrderParam || orders[0]?.id || 'ORD-2026-1006');
  const [liveTrackingState, setLiveTrackingState] = useState<{
    orderId: string;
    record: TrackingRecord;
  } | null>(null);

  const matchedOrder = useMemo(() => {
    const q = lookup.trim().toLowerCase();
    return orders.find(
      (o) => o.id.toLowerCase() === q || o.trackingNumber.toLowerCase() === q
    );
  }, [orders, lookup]);

  const baseTracking = useMemo(() => {
    if (!matchedOrder) return null;
    return tracking.find((t) => t.orderId === matchedOrder.id) || null;
  }, [tracking, matchedOrder]);

  useEffect(() => {
    if (!firebaseUser || !matchedOrder?.id) return;
    const orderId = matchedOrder.id;
    const unsub = subscribeToOrderTracking(orderId, (rec) => {
      setLiveTrackingState({ orderId, record: rec });
    });
    return () => {
      if (unsub) unsub();
    };
  }, [firebaseUser, matchedOrder?.id]);

  const liveTracking =
    liveTrackingState && liveTrackingState.orderId === matchedOrder?.id
      ? liveTrackingState.record
      : null;
  const activeTracking = liveTracking || baseTracking;
  const currentStage = activeTracking?.currentStage || matchedOrder?.status || 'Confirmed';
  const currentStepIdx = PIPELINE.indexOf(currentStage);

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Track My Order</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time stage pipeline and timestamped fulfillment history
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Order ID or Tracking #"
              className="h-10 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono-num w-56"
            />
          </div>
          <select
            value={matchedOrder?.id || ''}
            onChange={(e) => setLookup(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option value="">Select an order...</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} ({o.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {!matchedOrder ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2">
          <Truck className="w-9 h-9 text-slate-400 mx-auto" />
          <p className="font-semibold">No order matched &ldquo;{lookup}&rdquo;</p>
          <p className="text-xs text-slate-500">
            Check your Order ID (e.g. ORD-2026-1006) or Tracking Number (e.g. SE-TRK-880105).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Timeline & Stages */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">Tracking Number</p>
                  <p className="font-mono-num text-lg font-bold text-blue-600 dark:text-blue-400">
                    {activeTracking?.trackingNumber || matchedOrder.trackingNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Order ID</p>
                  <p className="font-mono-num text-sm font-semibold">{matchedOrder.id}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Expected Delivery</p>
                  <p className="text-sm font-semibold">
                    {activeTracking?.expectedDelivery || matchedOrder.expectedDelivery}
                  </p>
                </div>
              </div>

              {currentStage === 'Cancelled' ? (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-sm text-rose-700 dark:text-rose-300 font-medium">
                  This order has been cancelled.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  {PIPELINE.map((stage, idx) => {
                    const completed = idx <= currentStepIdx;
                    const active = idx === currentStepIdx;
                    return (
                      <div
                        key={stage}
                        className={`p-3 rounded-xl border text-center space-y-1.5 ${
                          active
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                            : completed
                            ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20'
                            : 'border-slate-200 dark:border-slate-800 opacity-60'
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2
                            className={`w-5 h-5 mx-auto ${
                              active ? 'text-blue-600' : 'text-emerald-600'
                            }`}
                          />
                        ) : (
                          <Clock className="w-5 h-5 mx-auto text-slate-400" />
                        )}
                        <p className="text-xs font-semibold">{stage}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Timestamped History */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="font-display text-base font-bold">Timestamped Tracking History</h2>
                <div className="space-y-4">
                  {(activeTracking?.events || [])
                    .slice()
                    .reverse()
                    .map((ev, i) => (
                      <div key={i} className="flex gap-3 text-xs">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1 shrink-0" />
                        <div className="flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-slate-900 dark:text-white">
                              {ev.stage}
                            </span>
                            <span className="font-mono-num text-slate-500">
                              {new Date(ev.timestamp).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">{ev.note}</p>
                          <p className="text-slate-400">
                            {ev.location}
                            {ev.updatedBy ? ` · Updated by ${ev.updatedBy}` : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-bold text-base">Ordered Products</h3>
              <div className="space-y-3">
                {matchedOrder.items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <div className="w-14 h-12 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <SafeImage src={item.image} alt={item.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{item.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Qty {item.quantity} · ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                <p className="font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  Delivery Address
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {matchedOrder.shippingAddress.recipientName} ({matchedOrder.shippingAddress.phone})
                </p>
                <p className="text-slate-500">
                  {matchedOrder.shippingAddress.line1}, {matchedOrder.shippingAddress.city},{' '}
                  {matchedOrder.shippingAddress.state} - {matchedOrder.shippingAddress.pincode}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-10 text-sm text-slate-500">Loading tracking...</div>}>
        <TrackContent />
      </Suspense>
    </CustomerShell>
  );
}
