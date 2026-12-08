'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RotateCcw } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { useStore } from '@/context/StoreContext';

function ReturnsContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get('order') || '';
  const { orders, returns, user, submitReturnRequest } = useStore();

  const [orderId, setOrderId] = useState(initialOrderId || orders[0]?.id || '');
  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === orderId) || orders[0],
    [orders, orderId]
  );
  const [productId, setProductId] = useState(selectedOrder?.items[0]?.productId || '');
  const [reqType, setReqType] = useState<'Return' | 'Replacement'>('Return');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const myReturns = useMemo(() => {
    if (!user) return returns;
    const mine = returns.filter((r) => r.userId === user.uid);
    return mine.length > 0 ? mine : returns;
  }, [returns, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !reason.trim()) return;
    const item =
      selectedOrder.items.find((i) => i.productId === productId) || selectedOrder.items[0];
    if (!item) return;
    setSubmitting(true);
    await submitReturnRequest({
      orderId: selectedOrder.id,
      productId: item.productId,
      productName: item.name,
      type: reqType,
      reason: reason.trim(),
    });
    setReason('');
    setSubmitting(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Returns and Replacements</h1>
        <p className="text-xs text-slate-500 mt-1">
          Request a pickup return or unit replacement and track staff approval status
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-blue-600" />
            Submit New Request
          </h2>

          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-slate-600 dark:text-slate-300">Order</label>
            <select
              value={selectedOrder?.id || ''}
              onChange={(e) => {
                setOrderId(e.target.value);
                const ord = orders.find((o) => o.id === e.target.value);
                if (ord?.items[0]) setProductId(ord.items[0].productId);
              }}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} — {o.items[0]?.name}
                </option>
              ))}
            </select>
          </div>

          {selectedOrder && (
            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-600 dark:text-slate-300">Product</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {selectedOrder.items.map((it) => (
                  <option key={it.productId} value={it.productId}>
                    {it.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-slate-600 dark:text-slate-300">Request Type</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Return', 'Replacement'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setReqType(t)}
                  className={`h-10 rounded-lg border font-semibold transition-colors ${
                    reqType === t
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-slate-600 dark:text-slate-300">Reason</label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe why you need a return or replacement..."
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            {submitting ? 'Submitting...' : `Submit ${reqType} Request`}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-lg font-bold">Request History ({myReturns.length})</h2>
          {myReturns.map((ret) => (
            <div
              key={ret.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono-num font-bold text-sm">
                  {ret.id} · {ret.type}
                </span>
                <span
                  className={`font-semibold ${
                    ret.status === 'Completed' || ret.status === 'Approved'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : ret.status === 'Rejected'
                      ? 'text-rose-600'
                      : 'text-amber-600'
                  }`}
                >
                  {ret.status}
                </span>
              </div>
              <p className="text-sm font-semibold">{ret.productName}</p>
              <p className="text-xs text-slate-500">
                Order {ret.orderId} · Reason: {ret.reason}
              </p>
              {ret.refundStatus && (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Progress: {ret.refundStatus}
                </p>
              )}
              {ret.staffResponse && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-xs">
                  <span className="font-semibold">Staff Response:</span> {ret.staffResponse}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ReturnsPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-10 text-sm text-slate-500">Loading returns...</div>}>
        <ReturnsContent />
      </Suspense>
    </CustomerShell>
  );
}
