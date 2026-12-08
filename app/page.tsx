'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { ProductCard } from '@/components/ProductCard';
import { SafeImage } from '@/components/SafeImage';
import { useStore } from '@/context/StoreContext';
import type { Product } from '@/types/shopease';

export default function HomePage() {
  const {
    products,
    categories,
    banners,
    recommendations,
    recentlyViewedIds,
    preferences,
    homepageSettings,
    loading,
  } = useStore();

  const activeBanners = useMemo(
    () =>
      banners
        .filter((b) => b.active)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [banners]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const catRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeBanners.length <= 1 || preferences.reducedAnimations) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeBanners.length, preferences.reducedAnimations]);

  const safeSlideIdx = activeBanners.length > 0 ? slideIdx % activeBanners.length : 0;
  const currentBanner = activeBanners[safeSlideIdx];

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products]
  );

  // Independent section data computations (zero fallback substitution between sections)
  const bestSellers = useMemo(
    () =>
      [...activeProducts]
        .filter((p) => p.soldCount > 0)
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 8),
    [activeProducts]
  );

  const mostLiked = useMemo(
    () =>
      [...activeProducts]
        .filter((p) => p.likeCount > 0)
        .sort((a, b) => b.likeCount - a.likeCount)
        .slice(0, 8),
    [activeProducts]
  );

  const recommendedItems = useMemo(() => {
    if (!preferences.privacy.personalizedRecommendations) return [];
    const sortedRecs = [...recommendations].sort((a, b) => b.score - a.score);
    const results: Array<{ product: Product; reason: string }> = [];
    for (const rec of sortedRecs) {
      const p = activeProducts.find((x) => x.id === rec.productId);
      if (p) results.push({ product: p, reason: rec.reason });
    }
    return results.slice(0, 8);
  }, [recommendations, activeProducts, preferences.privacy.personalizedRecommendations]);

  const recentlyViewedProducts = useMemo(() => {
    if (!preferences.privacy.saveBrowsingHistory) return [];
    return recentlyViewedIds
      .map((id) => activeProducts.find((p) => p.id === id))
      .filter(Boolean) as Product[];
  }, [recentlyViewedIds, activeProducts, preferences.privacy.saveBrowsingHistory]);

  const newArrivals = useMemo(
    () =>
      [...activeProducts]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 8),
    [activeProducts]
  );

  const specialDeals = useMemo(
    () =>
      activeProducts
        .filter((p) => p.dealActive)
        .sort((a, b) => b.discountPercent - a.discountPercent)
        .slice(0, 8),
    [activeProducts]
  );

  const popularCategories = useMemo(
    () =>
      categories
        .filter((c) => c.featured)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((cat) => ({
          category: cat,
          count: activeProducts.filter((p) => p.category === cat.name).length,
        }))
        .filter((item) => item.count > 0),
    [categories, activeProducts]
  );

  // Merge shared staff visibility with customer's personal ordering & visibility
  const orderedSections = useMemo(() => {
    const sharedDisabled = new Set(
      homepageSettings.sections.filter((s) => !s.enabled).map((s) => s.id)
    );
    return [...preferences.homepageSections]
      .sort((a, b) => a.order - b.order)
      .filter((sec) => sec.enabled && !sharedDisabled.has(sec.id));
  }, [preferences.homepageSections, homepageSettings.sections]);

  const gridColsClass =
    preferences.cardsPerRow === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  const compact = preferences.density === 'compact';

  return (
    <CustomerShell>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-5 pb-12 space-y-12">
        {/* Hero Auto-Sliding Promotional Banner */}
        {activeBanners.length > 0 && currentBanner && (
          <section aria-label="Featured promotions" className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
            <div className="relative h-[320px] sm:h-[400px] lg:h-[440px]">
              <SafeImage
                src={currentBanner.image}
                alt={currentBanner.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12 lg:px-16 max-w-2xl space-y-4">
                <p className="text-xs font-semibold tracking-wide text-blue-300">
                  Featured Collection
                </p>
                <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.12] tracking-tight">
                  {currentBanner.title}
                </h1>
                <p className="text-sm sm:text-base text-slate-200 max-w-lg leading-relaxed">
                  {currentBanner.subtitle}
                </p>
                <div className="pt-1 flex items-center gap-3">
                  <Link
                    href={currentBanner.ctaLink || '/products'}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    {currentBanner.ctaText}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/products"
                    className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white/15 text-white text-sm font-medium hover:bg-white/25 backdrop-blur transition-colors whitespace-nowrap"
                  >
                    Browse All
                  </Link>
                </div>
              </div>

              {activeBanners.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 text-white flex items-center justify-center transition-colors"
                    aria-label="Previous banner"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % activeBanners.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 text-white flex items-center justify-center transition-colors"
                    aria-label="Next banner"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                    {activeBanners.map((b, i) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        aria-label={`Go to slide ${i + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          i === safeSlideIdx ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Horizontal Scrolling Category Carousel */}
        {categories.length > 0 && (
          <section aria-label="Product categories" className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Shop by Category
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {categories.length} departments · {activeProducts.length} active items
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => catRailRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
                  aria-label="Scroll categories left"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => catRailRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
                  aria-label="Scroll categories right"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={catRailRef}
              className="flex gap-4 overflow-x-auto no-scrollbar pb-1 snap-x"
            >
              {categories
                .slice()
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?category=${encodeURIComponent(cat.name)}`}
                    className="snap-start shrink-0 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden hover:border-blue-500 transition-colors group"
                  >
                    <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {cat.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {cat.subcategories.slice(0, 2).join(' · ')}
                      </p>
                    </div>
                  </Link>
                ))}
            </div>
          </section>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse"
              />
            ))}
          </div>
        ) : (
          orderedSections.map((section) => {
            if (section.id === 'best_sellers') {
              if (bestSellers.length === 0) return null;
              return (
                <section key={section.id} className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Best Sellers
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Ranked by verified order sales volume
                      </p>
                    </div>
                    <Link
                      href="/products?sort=bestsellers"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      View all
                    </Link>
                  </div>
                  <div className={`grid ${gridColsClass} gap-5`}>
                    {bestSellers.slice(0, preferences.cardsPerRow).map((p) => (
                      <ProductCard key={p.id} product={p} compact={compact} />
                    ))}
                  </div>
                </section>
              );
            }

            if (section.id === 'deals') {
              if (specialDeals.length === 0) return null;
              return (
                <section key={section.id} className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Special Deals
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Active limited-time catalog price reductions
                      </p>
                    </div>
                    <Link
                      href="/products?deals=1"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      All deals
                    </Link>
                  </div>
                  <div className={`grid ${gridColsClass} gap-5`}>
                    {specialDeals.slice(0, preferences.cardsPerRow).map((p) => (
                      <ProductCard key={p.id} product={p} compact={compact} />
                    ))}
                  </div>
                </section>
              );
            }

            if (section.id === 'most_liked') {
              if (mostLiked.length === 0) return null;
              return (
                <section key={section.id} className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Most Liked
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Top shopper wishlist favorites across ShopEase
                      </p>
                    </div>
                    <Link
                      href="/products?sort=mostliked"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      Explore favorites
                    </Link>
                  </div>
                  <div className={`grid ${gridColsClass} gap-5`}>
                    {mostLiked.slice(0, preferences.cardsPerRow).map((p) => (
                      <ProductCard key={p.id} product={p} compact={compact} />
                    ))}
                  </div>
                </section>
              );
            }

            if (section.id === 'recommended') {
              if (recommendedItems.length === 0) return null;
              return (
                <section key={section.id} className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-blue-600" />
                        Recommended Products
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Curated pairings tailored to your preferences
                      </p>
                    </div>
                    <Link
                      href="/settings"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      Customize feed
                    </Link>
                  </div>
                  <div className={`grid ${gridColsClass} gap-5`}>
                    {recommendedItems.slice(0, preferences.cardsPerRow).map(({ product, reason }) => (
                      <div key={product.id} className="flex flex-col gap-1.5">
                        <ProductCard product={product} compact={compact} />
                        <p className="text-xs text-slate-500 dark:text-slate-400 px-1 truncate">
                          {reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (section.id === 'new_arrivals') {
              if (newArrivals.length === 0) return null;
              return (
                <section key={section.id} className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        New Arrivals
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Latest releases added to our catalog
                      </p>
                    </div>
                    <Link
                      href="/products?sort=newest"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      See newest
                    </Link>
                  </div>
                  <div className={`grid ${gridColsClass} gap-5`}>
                    {newArrivals.slice(0, preferences.cardsPerRow).map((p) => (
                      <ProductCard key={p.id} product={p} compact={compact} />
                    ))}
                  </div>
                </section>
              );
            }

            if (section.id === 'recently_viewed') {
              if (recentlyViewedProducts.length === 0) return null;
              return (
                <section key={section.id} className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Recently Viewed
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Pick up right where you left off
                      </p>
                    </div>
                    <Link
                      href="/settings"
                      className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 whitespace-nowrap"
                    >
                      Manage history
                    </Link>
                  </div>
                  <div className={`grid ${gridColsClass} gap-5`}>
                    {recentlyViewedProducts.slice(0, preferences.cardsPerRow).map((p) => (
                      <ProductCard key={p.id} product={p} compact={compact} />
                    ))}
                  </div>
                </section>
              );
            }

            if (section.id === 'popular_categories') {
              if (popularCategories.length === 0) return null;
              return (
                <section key={section.id} className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      Popular Categories
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Most explored departments this week
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {popularCategories.slice(0, 8).map(({ category, count }) => (
                      <Link
                        key={category.id}
                        href={`/products?category=${encodeURIComponent(category.name)}`}
                        className="flex items-center gap-3.5 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors"
                      >
                        <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                          <SafeImage src={category.image} alt={category.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {category.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {count} products
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            }

            return null;
          })
        )}
      </div>
    </CustomerShell>
  );
}
