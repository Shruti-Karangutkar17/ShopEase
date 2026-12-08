'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Star,
  Heart,
  ShoppingBag,
  ArrowLeftRight,
  ShieldCheck,
  Truck,
  ChevronRight,
  Check,
} from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { SafeImage } from '@/components/SafeImage';
import { ProductCard, formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const productId = params?.id || '';
  const {
    products,
    reviews,
    deliveryLocation,
    addToCart,
    toggleWishlist,
    isWishlisted,
    toggleCompare,
    compareIds,
    recordRecentlyViewed,
    submitReview,
  } = useStore();

  const product = useMemo(() => products.find((p) => p.id === productId), [products, productId]);
  const [selectedImageState, setSelectedImageState] = useState<{
    productId: string;
    index: number;
  }>({ productId, index: 0 });
  const selectedImage =
    selectedImageState.productId === productId ? selectedImageState.index : 0;
  const [qty, setQty] = useState(1);

  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    if (product?.id) {
      recordRecentlyViewed(product.id);
    }
  }, [product?.id, recordRecentlyViewed]);

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === productId),
    [reviews, productId]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category && p.status === 'active')
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <CustomerShell>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">Product not found</h1>
          <Link
            href="/products"
            className="inline-flex px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
          >
            Back to Catalog
          </Link>
        </div>
      </CustomerShell>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const compared = compareIds.includes(product.id);
  const outOfStock = product.stockQuantity <= 0;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    setSubmittingRev(true);
    await submitReview(product.id, revRating, revTitle.trim() || 'Customer Review', revComment.trim());
    setRevTitle('');
    setRevComment('');
    setSubmittingRev(false);
  };

  return (
    <CustomerShell>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            href={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-blue-600"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 dark:text-slate-100 font-medium truncate">
            {product.name}
          </span>
        </nav>

        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-20">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <SafeImage
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImageState({ productId: product.id, index: i })}
                    className={`w-20 h-16 rounded-lg overflow-hidden border-2 transition-colors shrink-0 ${
                      selectedImage === i
                        ? 'border-blue-600'
                        : 'border-slate-200 dark:border-slate-800 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={img} alt={`${product.name} view ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Panel */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {product.brand} · {product.subcategory || product.category}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-3 text-sm tabular-nums">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 dark:text-slate-400">
                {product.reviewCount} verified reviews
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 dark:text-slate-400">
                {product.soldCount} sold
              </span>
            </div>

            <div className="py-4 border-y border-slate-200 dark:border-slate-800 space-y-1.5 tabular-nums">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-slate-900 dark:text-white">
                  {formatINR(product.sellingPrice)}
                </span>
                {product.originalPrice > product.sellingPrice && (
                  <>
                    <span className="text-base text-slate-400 line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Save {product.discountPercent}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inclusive of all taxes · SKU {product.id}
              </p>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>

            {/* Stock & Logistics */}
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <Check className={`w-4 h-4 ${outOfStock ? 'text-rose-500' : 'text-emerald-600'}`} />
                <span className="font-medium">
                  {outOfStock
                    ? 'Currently out of stock'
                    : `In stock (${product.stockQuantity} units available)`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" />
                <span>
                  {product.deliveryEstimate} to <strong>{deliveryLocation}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-slate-500" />
                <span>{product.warranty}</span>
              </div>
            </div>

            {/* Qty + Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-10 text-base font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))}
                    className="w-9 h-10 text-base font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addToCart(product.id, qty)}
                  className="flex-1 h-10 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`h-10 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    wishlisted
                      ? 'border-rose-300 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                  {wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className={`h-10 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    compared
                      ? 'border-blue-300 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  {compared ? 'In Compare List' : 'Compare'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications & Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Technical Specifications</h2>
            <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {Object.entries(product.specifications || {}).map(([k, v]) => (
                <div key={k} className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100 text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
            <h2 className="font-display text-lg font-bold">
              Customer Reviews ({productReviews.length})
            </h2>

            <form
              onSubmit={handleReviewSubmit}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold">Write a Review</span>
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
              <textarea
                rows={2}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience with build quality, performance, or value..."
                required
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-blue-700"
              >
                {submittingRev ? 'Posting...' : 'Post Review'}
              </button>
            </form>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {productReviews.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  No written reviews yet. Be the first to review this product.
                </p>
              ) : (
                productReviews.map((rev) => (
                  <div key={rev.id} className="py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {rev.userName}
                        {rev.verifiedPurchase && (
                          <span className="ml-2 text-emerald-700 dark:text-emerald-400 font-normal">
                            · Verified Purchase
                          </span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}
                      </span>
                    </div>
                    {rev.title && (
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {rev.title}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold">Related in {product.category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </CustomerShell>
  );
}
