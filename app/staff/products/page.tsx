'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X, Upload } from 'lucide-react';
import { StaffShell } from '@/components/StaffShell';
import { SafeImage } from '@/components/SafeImage';
import { formatINR } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import { uploadImageToFirebaseStorage } from '@/lib/firestore-sync';
import type { Product } from '@/types/shopease';

function emptyProduct(): Product {
  const now = new Date().toISOString();
  return {
    id: `prod-${Date.now().toString(36)}`,
    name: '',
    category: 'Electronics',
    subcategory: 'Headphones',
    brand: '',
    description: '',
    originalPrice: 1999,
    sellingPrice: 1499,
    discountPercent: 25,
    stockQuantity: 20,
    reservedQuantity: 0,
    soldCount: 0,
    lowStockLimit: 8,
    likeCount: 0,
    rating: 4.5,
    reviewCount: 0,
    specifications: { Material: 'Standard', Model: '2026' },
    warranty: '1 Year Manufacturer Warranty',
    deliveryEstimate: 'Delivery in 2–3 business days',
    images: ['/catalog/electronics.svg'],
    status: 'active',
    featured: false,
    dealActive: false,
    dealLabel: '',
    createdAt: now,
    updatedAt: now,
  };
}

export default function StaffProductsPage() {
  const { products, categories, upsertProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editing, setEditing] = useState<Product | null>(null);
  const [specsText, setSpecsText] = useState('');
  const [imagesText, setImagesText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const openEditor = (prod: Product) => {
    setEditing({ ...prod });
    setSpecsText(
      Object.entries(prod.specifications || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n')
    );
    setImagesText((prod.images || []).join('\n'));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !editing) return;
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const url = await uploadImageToFirebaseStorage('products', editing.id, file);
      if (url) uploaded.push(url);
    }
    const nextImgs = [...imagesText.split('\n').map((s) => s.trim()).filter(Boolean), ...uploaded];
    setImagesText(nextImgs.join('\n'));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const specs: Record<string, string> = {};
    specsText.split('\n').forEach((line) => {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k && v) specs[k] = v;
      }
    });
    const imgs = imagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const orig = Math.max(0, Number(editing.originalPrice));
    const sell = Math.max(0, Number(editing.sellingPrice));
    const discountPercent = orig > sell && orig > 0 ? Math.round(((orig - sell) / orig) * 100) : 0;

    await upsertProduct({
      ...editing,
      originalPrice: orig,
      sellingPrice: sell,
      discountPercent,
      stockQuantity: Math.max(0, Number(editing.stockQuantity)),
      specifications: specs,
      images: imgs.length > 0 ? imgs : ['/catalog/electronics.svg'],
      updatedAt: new Date().toISOString(),
    });
    setEditing(null);
  };

  return (
    <StaffShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Product Management</h1>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {products.length} total products · Changes reflect immediately on the customer storefront
            </p>
          </div>
          <button
            type="button"
            onClick={() => openEditor(emptyProduct())}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name, brand, or ID..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-9 rounded-md overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                          <SafeImage src={p.images[0]} alt={p.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate max-w-[240px]">
                            {p.name}
                          </p>
                          <p className="text-slate-500 font-mono-num">
                            {p.id} · {p.brand}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.category}
                      <span className="block text-slate-400">{p.subcategory}</span>
                    </td>
                    <td className="px-4 py-3 font-mono-num">
                      <span className="font-semibold">{formatINR(p.sellingPrice)}</span>
                      <span className="block text-slate-400 line-through">
                        {formatINR(p.originalPrice)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono-num font-semibold">
                      {p.stockQuantity}
                    </td>
                    <td className="px-4 py-3 capitalize">
                      <span
                        className={
                          p.status === 'active'
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : 'text-slate-500'
                        }
                      >
                        {p.status}
                      </span>
                      {p.featured && (
                        <span className="block text-[11px] text-blue-600">Featured</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditor(p)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteProduct(p.id)}
                          className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add / Edit Modal */}
        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <form
              onSubmit={handleSave}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="font-display text-lg font-bold">
                  {products.some((p) => p.id === editing.id) ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Product ID</label>
                  <input
                    type="text"
                    required
                    value={editing.id}
                    onChange={(e) => setEditing({ ...editing, id: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={editing.brand}
                    onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Category *</label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Subcategory</label>
                  <input
                    type="text"
                    value={editing.subcategory}
                    onChange={(e) => setEditing({ ...editing, subcategory: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editing.originalPrice}
                    onChange={(e) =>
                      setEditing({ ...editing, originalPrice: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editing.sellingPrice}
                    onChange={(e) =>
                      setEditing({ ...editing, sellingPrice: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editing.stockQuantity}
                    onChange={(e) =>
                      setEditing({ ...editing, stockQuantity: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Status</label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as Product['status'],
                      })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editing.description}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Warranty</label>
                  <input
                    type="text"
                    value={editing.warranty}
                    onChange={(e) => setEditing({ ...editing, warranty: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Deal Label (if deal active)</label>
                  <input
                    type="text"
                    value={editing.dealLabel || ''}
                    onChange={(e) => setEditing({ ...editing, dealLabel: e.target.value })}
                    placeholder="e.g. 20% Off"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Specifications (Key: Value per line)</label>
                  <textarea
                    rows={3}
                    value={specsText}
                    onChange={(e) => setSpecsText(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold">Product Image URLs (1 per line)</label>
                    <label className="inline-flex items-center gap-1 text-blue-600 cursor-pointer font-semibold">
                      <Upload className="w-3.5 h-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    value={imagesText}
                    onChange={(e) => setImagesText(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                      className="rounded accent-blue-600"
                    />
                    Featured Product
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.dealActive}
                      onChange={(e) => setEditing({ ...editing, dealActive: e.target.checked })}
                      className="rounded accent-blue-600"
                    />
                    Active Special Deal
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </StaffShell>
  );
}
