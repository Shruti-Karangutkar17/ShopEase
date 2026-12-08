'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, ArrowLeftRight, X } from 'lucide-react';
import Link from 'next/link';
import { CustomerShell } from '@/components/CustomerShell';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const { products, categories, compareIds, preferences } = useStore();

  const initialCat = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || 'featured';
  const initialDeals = searchParams.get('deals') === '1';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState(initialSort);
  const [dealsOnly, setDealsOnly] = useState(initialDeals);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(200000);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products]
  );

  const brands = useMemo(() => {
    const set = new Set(activeProducts.map((p) => p.brand));
    return ['All', ...Array.from(set).sort()];
  }, [activeProducts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (dealsOnly && !p.dealActive) return false;
      if (inStockOnly && p.stockQuantity <= 0) return false;
      if (p.sellingPrice > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
    if (sortBy === 'bestsellers') return [...list].sort((a, b) => b.soldCount - a.soldCount);
    if (sortBy === 'mostliked') return [...list].sort((a, b) => b.likeCount - a.likeCount);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [activeProducts, selectedCategory, selectedBrand, dealsOnly, inStockOnly, maxPrice, query, sortBy]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {selectedCategory === 'All' ? 'All Products' : selectedCategory}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Showing {filtered.length} of {activeProducts.length} active catalog items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {compareIds.length > 0 && (
            <Link
              href="/compare"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Compare ({compareIds.length})
            </Link>
          )}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="bestsellers">Sort: Best Sellers</option>
            <option value="mostliked">Sort: Most Liked</option>
            <option value="rating">Sort: Top Rated</option>
            <option value="newest">Sort: Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 pt-6">
        {/* Filter Sidebar */}
        <aside className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-blue-600" />
                Filters
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedBrand('All');
                  setQuery('');
                  setDealsOnly(false);
                  setInStockOnly(false);
                  setMaxPrice(200000);
                }}
                className="text-xs text-blue-600 hover:underline"
              >
                Reset
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Keyword
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Name, brand, spec..."
                  className="w-full h-9 px-3 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Category</p>
              <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                {['All', ...categories.map((c) => c.name)].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                      selectedCategory === cat
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Brand
              </label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              >
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Max Price</span>
                <span className="font-mono-num font-semibold">
                  ₹{maxPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={200000}
                step={1000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={dealsOnly}
                  onChange={(e) => setDealsOnly(e.target.checked)}
                  className="rounded accent-blue-600"
                />
                Special Deals only
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded accent-blue-600"
                />
                In Stock only
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div>
          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
              <p className="text-base font-semibold">No matching products found</p>
              <p className="text-xs text-slate-500">
                Try adjusting your price cap, brand, or search keyword.
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-5 ${
                preferences.cardsPerRow === 3
                  ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
              }`}
            >
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} compact={preferences.density === 'compact'} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<div className="p-10 text-sm text-slate-500">Loading catalog...</div>}>
        <ProductsCatalogContent />
      </Suspense>
    </CustomerShell>
  );
}
