'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { X, Plus, ShoppingBag, Star } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { SafeImage } from '@/components/SafeImage';
import { formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function ComparePage() {
  const { compareIds, toggleCompare, clearCompare, products, addToCart } = useStore();
  const [selectedToAdd, setSelectedToAdd] = useState('');

  const comparedProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean) as typeof products,
    [compareIds, products]
  );

  const allSpecKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const p of comparedProducts) {
      Object.keys(p.specifications || {}).forEach((k) => keys.add(k));
    }
    return Array.from(keys);
  }, [comparedProducts]);

  const availableToAdd = useMemo(
    () => products.filter((p) => p.status === 'active' && !compareIds.includes(p.id)),
    [products, compareIds]
  );

  return (
    <CustomerShell>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">Compare Products</h1>
            <p className="text-xs text-slate-500 mt-1">
              Compare 2 to 4 products side by side across pricing, ratings, and technical specifications
            </p>
          </div>
          <div className="flex items-center gap-2">
            {compareIds.length < 4 && (
              <div className="flex items-center gap-2">
                <select
                  value={selectedToAdd}
                  onChange={(e) => setSelectedToAdd(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs max-w-[220px]"
                >
                  <option value="">Add product to compare...</option>
                  {availableToAdd.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!selectedToAdd}
                  onClick={() => {
                    if (selectedToAdd) {
                      toggleCompare(selectedToAdd);
                      setSelectedToAdd('');
                    }
                  }}
                  className="h-9 px-3 rounded-lg bg-blue-600 text-white text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            )}
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {comparedProducts.length < 2 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
            <h2 className="font-display text-lg font-semibold">
              Select at least 2 products to compare ({comparedProducts.length} selected)
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Use the dropdown above or click the Compare icon on any product card in the storefront.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <table className="w-full text-sm border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="w-48 p-4 text-left text-xs font-semibold text-slate-500 align-top">
                    Product
                  </th>
                  {comparedProducts.map((p) => (
                    <th key={p.id} className="p-4 text-left align-top min-w-[220px]">
                      <div className="relative space-y-2.5">
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 dark:bg-slate-800 text-slate-500 hover:text-rose-600 flex items-center justify-center shadow"
                          aria-label={`Remove ${p.name}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <SafeImage src={p.images[0]} alt={p.name} />
                        </div>
                        <Link
                          href={`/products/${p.id}`}
                          className="block font-display font-semibold text-slate-900 dark:text-white hover:text-blue-600"
                        >
                          {p.name}
                        </Link>
                        <button
                          type="button"
                          disabled={p.stockQuantity <= 0}
                          onClick={() => addToCart(p.id, 1)}
                          className="w-full py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:bg-slate-300 inline-flex items-center justify-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Add to Cart
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Brand</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 font-medium">{p.brand}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Selling Price</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 font-bold text-sm tabular-nums text-blue-600 dark:text-blue-400">
                      {formatINR(p.sellingPrice)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Discount</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 tabular-nums">{p.discountPercent}% off</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Rating & Reviews</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {p.rating.toFixed(1)}
                      </span>{' '}
                      ({p.reviewCount})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Availability</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4">
                      {p.stockQuantity > 0 ? `${p.stockQuantity} in stock` : 'Out of stock'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Warranty</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4">{p.warranty}</td>
                  ))}
                </tr>
                {allSpecKeys.map((key) => {
                  const vals = comparedProducts.map((p) => p.specifications?.[key] || '—');
                  const differs = new Set(vals).size > 1;
                  return (
                    <tr key={key} className={differs ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''}>
                      <td className="p-4 font-semibold text-slate-500">
                        {key}
                        {differs && (
                          <span className="block text-[10px] font-normal text-blue-600">
                            Differs
                          </span>
                        )}
                      </td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="p-4">
                          {p.specifications?.[key] || '—'}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
