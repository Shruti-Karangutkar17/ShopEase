'use client';

import React, { useMemo, useState } from 'react';
import { StaffShell } from '@/components/StaffShell';
import { useStore } from '@/context/StoreContext';

export default function StaffInventoryPage() {
  const { products, inventoryLogs, adjustInventory } = useStore();
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [stockInput, setStockInput] = useState(0);
  const [limitInput, setLimitInput] = useState(8);
  const [reason, setReason] = useState('Warehouse restock');

  const filtered = useMemo(() => {
    if (filter === 'out') return products.filter((p) => p.stockQuantity === 0);
    if (filter === 'low')
      return products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.lowStockLimit);
    return products;
  }, [products, filter]);

  return (
    <StaffShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Inventory Management</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Track available, reserved, and sold quantities, set low-stock alerts, and prevent overselling
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            {[
              { id: 'all', label: `All (${products.length})` },
              {
                id: 'low',
                label: `Low Stock (${products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.lowStockLimit).length})`,
              },
              {
                id: 'out',
                label: `Out of Stock (${products.filter((p) => p.stockQuantity === 0).length})`,
              },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id as 'all' | 'low' | 'out')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                  filter === t.id
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold text-right">Available</th>
                  <th className="px-4 py-3 font-semibold text-right">Reserved</th>
                  <th className="px-4 py-3 font-semibold text-right">Sold</th>
                  <th className="px-4 py-3 font-semibold text-right">Low Limit</th>
                  <th className="px-4 py-3 font-semibold text-right">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-slate-400 font-mono-num">{p.id}</p>
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono-num font-bold ${
                        p.stockQuantity === 0
                          ? 'text-rose-600'
                          : p.stockQuantity <= p.lowStockLimit
                          ? 'text-amber-600'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {p.stockQuantity}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num">{p.reservedQuantity}</td>
                    <td className="px-4 py-3 text-right font-mono-num">{p.soldCount}</td>
                    <td className="px-4 py-3 text-right font-mono-num">{p.lowStockLimit}</td>
                    <td className="px-4 py-3 text-right">
                      {editingId === p.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            value={stockInput}
                            onChange={(e) => setStockInput(Number(e.target.value))}
                            className="w-16 h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                            title="New stock"
                          />
                          <input
                            type="number"
                            min={0}
                            value={limitInput}
                            onChange={(e) => setLimitInput(Number(e.target.value))}
                            className="w-14 h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                            title="Low limit"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              await adjustInventory(p.id, stockInput, limitInput, reason);
                              setEditingId(null);
                            }}
                            className="px-2.5 h-8 rounded bg-blue-600 text-white font-semibold"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-2 h-8 rounded border border-slate-200 dark:border-slate-700"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(p.id);
                            setStockInput(p.stockQuantity);
                            setLimitInput(p.lowStockLimit);
                            setReason('Manual inventory restock');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Adjust Stock
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold">Inventory History Log</h2>
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Product</th>
                  <th className="px-4 py-2.5 text-right">Change</th>
                  <th className="px-4 py-2.5 text-right">New Stock</th>
                  <th className="px-4 py-2.5">Reason</th>
                  <th className="px-4 py-2.5">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {inventoryLogs.slice(0, 25).map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-2.5 font-medium">{log.productName}</td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono-num font-semibold ${
                        log.change >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {log.change >= 0 ? `+${log.change}` : log.change}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num">{log.newStock}</td>
                    <td className="px-4 py-2.5 text-slate-500">{log.reason}</td>
                    <td className="px-4 py-2.5">{log.actorName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </StaffShell>
  );
}
