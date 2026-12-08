'use client';

import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { StaffShell } from '@/components/StaffShell';
import { SafeImage } from '@/components/SafeImage';
import { useStore } from '@/context/StoreContext';
import type { Banner, Category } from '@/types/shopease';

export default function StaffHomepagePage() {
  const {
    banners,
    categories,
    homepageSettings,
    upsertBanner,
    deleteBanner,
    upsertCategory,
    deleteCategory,
    updateHomepageSettings,
  } = useStore();

  const [newBanner, setNewBanner] = useState<Banner>({
    id: 'banner-draft',
    title: '',
    subtitle: '',
    ctaText: 'Shop Now',
    ctaLink: '/products',
    image: '/images/hero_flagship_tech_1796734879970.jpg',
    active: true,
    displayOrder: banners.length + 1,
    scheduleEnd: '2026-12-31',
  });

  const [newCatName, setNewCatName] = useState('');
  const [newCatSubs, setNewCatSubs] = useState('');

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBanner.title.trim()) return;
    await upsertBanner({ ...newBanner, id: `banner-${Date.now()}` });
    setNewBanner({
      ...newBanner,
      id: `banner-${Date.now()}`,
      title: '',
      subtitle: '',
    });
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const cat: Category = {
      id: `cat-${Date.now().toString(36)}`,
      name: newCatName.trim(),
      slug: newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      subcategories: newCatSubs
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: '/catalog/electronics.svg',
      featured: true,
      displayOrder: categories.length + 1,
      createdAt: new Date().toISOString(),
    };
    await upsertCategory(cat);
    setNewCatName('');
    setNewCatSubs('');
  };

  const moveBanner = async (idx: number, dir: -1 | 1) => {
    const sorted = [...banners].sort((a, b) => a.displayOrder - b.displayOrder);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const a = { ...sorted[idx], displayOrder: sorted[target].displayOrder };
    const b = { ...sorted[target], displayOrder: sorted[idx].displayOrder };
    await upsertBanner(a);
    await upsertBanner(b);
  };

  const toggleSharedSection = async (id: string) => {
    const nextSections = homepageSettings.sections.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    await updateHomepageSettings({
      ...homepageSettings,
      sections: nextSections,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <StaffShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold">Homepage, Banners & Categories</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Control shared storefront promotional banners, category taxonomy, and global section visibility
          </p>
        </div>

        {/* Banners */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <h2 className="font-display text-base font-bold">Hero Promotional Banners</h2>

          <form onSubmit={handleAddBanner} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs">
            <input
              type="text"
              required
              placeholder="Banner Headline *"
              value={newBanner.title}
              onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
              className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Subtitle"
              value={newBanner.subtitle}
              onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
              className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={newBanner.image}
              onChange={(e) => setNewBanner({ ...newBanner, image: e.target.value })}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="h-9 px-3 rounded-lg bg-blue-600 text-white font-semibold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Add Banner
            </button>
          </form>

          <div className="space-y-3">
            {[...banners]
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((b, idx, arr) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-24 h-14 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <SafeImage src={b.image} alt={b.title} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{b.title}</p>
                      <p className="text-slate-500 truncate">{b.subtitle}</p>
                      <p className="text-slate-400">
                        CTA: {b.ctaText} ({b.ctaLink}) · Ends {b.scheduleEnd || 'Always'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void upsertBanner({ ...b, active: !b.active })}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        b.active
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {b.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => void moveBanner(idx, -1)}
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === arr.length - 1}
                      onClick={() => void moveBanner(idx, 1)}
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteBanner(b.id)}
                      className="p-1.5 rounded border border-rose-200 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* Global Sections & Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Global Homepage Sections</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {homepageSettings.sections.map((sec) => (
                <label
                  key={sec.id}
                  className="py-2.5 flex items-center justify-between cursor-pointer"
                >
                  <span className="font-medium">{sec.label}</span>
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={() => void toggleSharedSection(sec.id)}
                    className="rounded accent-blue-600"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Categories & Subcategories</h2>
            <form onSubmit={handleAddCategory} className="flex gap-2 text-xs">
              <input
                type="text"
                placeholder="Category name"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Subcategories (comma-separated)"
                value={newCatSubs}
                onChange={(e) => setNewCatSubs(e.target.value)}
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="h-9 px-3 rounded-lg bg-blue-600 text-white font-semibold"
              >
                Add
              </button>
            </form>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs max-h-72 overflow-y-auto">
              {categories.map((cat) => (
                <div key={cat.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-slate-400">{cat.subcategories.join(', ')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteCategory(cat.id)}
                    className="text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
