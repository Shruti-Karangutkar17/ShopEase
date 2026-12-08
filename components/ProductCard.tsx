'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Star, ArrowLeftRight, Eye } from 'lucide-react';
import type { Product } from '@/types/shopease';
import { useStore } from '@/context/StoreContext';
import { SafeImage } from './SafeImage';

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, compareIds } = useStore();
  const wishlisted = isWishlisted(product.id);
  const compared = compareIds.includes(product.id);
  const outOfStock = product.stockQuantity <= 0;
  const lowStock = product.stockQuantity > 0 && product.stockQuantity <= product.lowStockLimit;

  return (
    <div
      className={`group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        compact ? 'text-sm' : ''
      }`}
    >
      <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800/70 overflow-hidden">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shadow-sm ${
              wishlisted
                ? 'bg-rose-600 text-white'
                : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:text-rose-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={compared ? 'Remove from comparison' : 'Compare product'}
            title="Compare product"
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shadow-sm ${
              compared
                ? 'bg-blue-600 text-white'
                : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:text-blue-600'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className={`flex-1 flex flex-col ${compact ? 'p-3.5 gap-2' : 'p-4 gap-2.5'}`}>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate font-medium">
            {product.brand} · {product.category}
          </span>
          {product.dealActive && product.dealLabel && (
            <span className="text-blue-600 dark:text-blue-400 font-semibold whitespace-nowrap shrink-0">
              {product.dealLabel}
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.id}`}
          className="font-display font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors min-h-[2.6rem]"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {product.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.reviewCount} reviews</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              outOfStock
                ? 'text-rose-600 dark:text-rose-400 font-medium'
                : lowStock
                ? 'text-amber-600 dark:text-amber-400 font-medium'
                : 'text-emerald-700 dark:text-emerald-400 font-medium'
            }
          >
            {outOfStock ? 'Out of stock' : lowStock ? `Only ${product.stockQuantity} left` : 'In stock'}
          </span>
        </div>

        <div className="flex items-baseline gap-2 pt-0.5 tabular-nums">
          <span className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {formatINR(product.sellingPrice)}
          </span>
          {product.originalPrice > product.sellingPrice && (
            <>
              <span className="text-xs text-slate-400 line-through">
                {formatINR(product.originalPrice)}
              </span>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {product.discountPercent}% off
              </span>
            </>
          )}
        </div>

        <div className="mt-auto pt-2 flex items-center gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product.id, 1)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {outOfStock ? 'Unavailable' : 'Add to Cart'}
          </button>
          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
