'use client';

import React, { useMemo, useState } from 'react';
import { Search, Truck, RefreshCw } from 'lucide-react';
import { StaffShell } from '@/components/StaffShell';
import { formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import type { OrderStage } from '@/types/shopease';

const STAGES: OrderStage[] = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function StaffOrdersPage() {
  const { orders, tracking, staff, updateOrderStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id || '');

  const deliveryAgents = useMemo(
    () => staff.filter((s) => s.active && (s.role === 'Delivery Staff' || s.role === 'Order Manager' || s.role === 'Admin')),
    [staff]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.trackingNumber.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || filtered[0] || null,
    [orders, selectedOrderId, filtered]
  );
  const activeTracking = useMemo(
    () => (activeOrder ? tracking.find((t) => t.orderId === activeOrder.id) : null),
    [tracking, activeOrder]
  );

  const [nextStage, setNextStage] = useState<OrderStage>(activeOrder?.status || 'Processing');
  const [trackingNo, setTrackingNo] = useState(activeOrder?.trackingNumber || '');
  const [deliveryStaff, setDeliveryStaff] = useState(
    activeOrder?.assignedDeliveryStaff || 'Kiran Rao'
  );
  const [note, setNote] = useState('');
  const [location, setLocation] = useState('');

  const selectOrder = (id: string) => {
    setSelectedOrderId(id);
    const o = orders.find((x) => x.id === id);
    if (o) {
      setNextStage(o.status);
      setTrackingNo(o.trackingNumber);
      setDeliveryStaff(o.assignedDeliveryStaff || 'Kiran Rao');
      setLocation(o.shippingAddress.city);
      setNote('');
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    await updateOrderStatus(
      activeOrder.id,
      nextStage,
      deliveryStaff,
      trackingNo,
      note.trim() || `Stage updated to ${nextStage}`,
      location.trim() || activeOrder.shippingAddress.city
    );
    setNote('');
  };

  return (
    <StaffShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Order, Delivery & Tracking Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Update fulfillment stages, assign delivery staff, generate tracking IDs, and log real-time delivery events
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, Customer, or Tracking #..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option value="All">All Statuses</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Orders List */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => selectOrder(o.id)}
                      className={`cursor-pointer transition-colors ${
                        activeOrder?.id === o.id
                          ? 'bg-blue-50/70 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-mono-num font-bold">{o.id}</p>
                        <p className="text-slate-400 font-mono-num">{o.trackingNumber}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{o.customerName}</p>
                        <p className="text-slate-400">{o.shippingAddress.city}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold">{o.status}</td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold">
                        {formatINR(o.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inspector & Live Tracking Editor */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
            {activeOrder ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="font-display text-base font-bold font-mono-num">
                      {activeOrder.id}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activeOrder.customerName} · {activeOrder.customerEmail}
                    </p>
                  </div>
                  <Truck className="w-5 h-5 text-blue-600" />
                </div>

                <div className="text-xs space-y-1 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg">
                  <p className="font-semibold">Items ({activeOrder.items.length})</p>
                  {activeOrder.items.map((it) => (
                    <p key={it.productId} className="text-slate-600 dark:text-slate-300">
                      {it.quantity}× {it.name} ({formatINR(it.price)})
                    </p>
                  ))}
                  <p className="pt-1 text-slate-500">
                    Address: {activeOrder.shippingAddress.line1}, {activeOrder.shippingAddress.city}
                  </p>
                </div>

                <form onSubmit={handleUpdate} className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold block mb-1">Delivery Stage</label>
                    <select
                      value={nextStage}
                      onChange={(e) => setNextStage(e.target.value as OrderStage)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Tracking Number</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={trackingNo}
                        onChange={(e) => setTrackingNo(e.target.value)}
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setTrackingNo(`SE-TRK-${Math.floor(880000 + Math.random() * 99999)}`)
                        }
                        className="px-2.5 h-9 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1"
                        title="Generate tracking number"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Gen
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Assigned Delivery Staff</label>
                    <select
                      value={deliveryStaff}
                      onChange={(e) => setDeliveryStaff(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {deliveryAgents.map((a) => (
                        <option key={a.uid} value={a.name}>
                          {a.name} ({a.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Hub / City Location"
                      className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Delivery note"
                      className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
                  >
                    Save & Push Tracking Update
                  </button>
                </form>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold">Tracking History</p>
                  <div className="space-y-2 max-h-44 overflow-y-auto text-[11px]">
                    {(activeTracking?.events || []).slice().reverse().map((ev, i) => (
                      <div key={i} className="p-2 rounded bg-slate-50 dark:bg-slate-800/60">
                        <div className="flex justify-between font-semibold">
                          <span>{ev.stage}</span>
                          <span className="font-mono-num text-slate-400">
                            {new Date(ev.timestamp).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{ev.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">Select an order to manage tracking.</p>
            )}
          </div>
        </div>
      </div>
    </StaffShell>
  );
}
