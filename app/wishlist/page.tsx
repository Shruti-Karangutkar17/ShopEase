'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function WishlistPage() {
  const { wishlists, products, user } = useStore();
  const activeUserId = user?.uid || 'guest-default';

  const wishlistProducts = useMemo(() => {
    const ids = new Set(
      wishlists.filter((w) => w.userId === activeUserId).map((w) => w.productId)
    );
    return products.filter((p) => ids.has(p.id));
  }, [wishlists, products, activeUserId]);

  return (
    <CustomerShell>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">My Wishlist</h1>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {wishlistProducts.length} saved product(s)
            </p>
          </div>
          <Link href="/products" className="text-xs font-semibold text-blue-600 hover:underline">
            Browse Catalog
          </Link>
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <Heart className="w-10 h-10 text-slate-400 mx-auto" />
            <h2 className="font-display text-lg font-semibold">No saved products yet</h2>
            <p className="text-xs text-slate-500">
              Tap the heart icon on any product to track price drops and save favorites.
            </p>
            <Link
              href="/products"
              className="inline-flex px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
            >
              Discover Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {wishlistProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
