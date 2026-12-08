'use client';

import React, { useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Trash2,
  User,
  Palette,
  LayoutGrid,
  Plus,
} from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { useStore } from '@/context/StoreContext';
import { DEFAULT_HOMEPAGE_SECTIONS } from '@/lib/seed-data';
import { uploadImageToFirebaseStorage } from '@/lib/firestore-sync';
import type { Address } from '@/types/shopease';

export default function CustomerSettingsPage() {
  const {
    user,
    activeCustomerProfile,
    preferences,
    updatePreferences,
    updateCustomerProfile,
    clearBrowsingHistory,
    firebaseUser,
    connectFirebaseGoogle,
    disconnectFirebaseGoogle,
  } = useStore();

  const [fullName, setFullName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [dob, setDob] = useState(user?.dateOfBirth || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');

  const [newAddrLabel, setNewAddrLabel] = useState('Home');
  const [newAddrLine1, setNewAddrLine1] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrState, setNewAddrState] = useState('');
  const [newAddrPin, setNewAddrPin] = useState('');

  const moveSection = (idx: number, dir: -1 | 1) => {
    const sorted = [...preferences.homepageSections].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const temp = sorted[idx];
    sorted[idx] = sorted[target];
    sorted[target] = temp;
    updatePreferences({
      homepageSections: sorted.map((s, i) => ({ ...s, order: i + 1 })),
    });
  };

  const toggleSection = (id: string) => {
    updatePreferences({
      homepageSections: preferences.homepageSections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageToFirebaseStorage('profiles', user?.uid || 'guest', file);
    setPhotoUrl(url);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCustomerProfile({
      name: fullName,
      mobile,
      dateOfBirth: dob,
      photoUrl,
    });
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrLine1.trim() || !newAddrCity.trim() || !newAddrPin.trim()) return;
    const addr: Address = {
      id: `addr-${Date.now()}`,
      label: newAddrLabel,
      recipientName: user?.name || 'Customer',
      phone: user?.mobile || '',
      line1: newAddrLine1.trim(),
      city: newAddrCity.trim(),
      state: newAddrState.trim() || 'Maharashtra',
      pincode: newAddrPin.trim(),
    };
    const nextAddrs = [...(activeCustomerProfile?.addresses || []), addr];
    await updateCustomerProfile({ addresses: nextAddrs });
    setNewAddrLine1('');
    setNewAddrCity('');
    setNewAddrState('');
    setNewAddrPin('');
  };

  return (
    <CustomerShell>
      <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Customer Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Personalize your theme, homepage layout, addresses, and privacy — changes apply only to your customer view.
          </p>
        </div>

        {/* Appearance */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Palette className="w-5 h-5 text-blue-600" />
            Appearance
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-600 dark:text-slate-300">Theme Mode</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => updatePreferences({ theme: t })}
                    className={`py-1.5 rounded-md font-semibold capitalize transition-colors ${
                      preferences.theme === t
                        ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-600 dark:text-slate-300">Layout Density</label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['comfortable', 'compact'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => updatePreferences({ density: d })}
                    className={`py-1.5 rounded-md font-semibold capitalize transition-colors ${
                      preferences.density === d
                        ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-600 dark:text-slate-300">Font Size</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['sm', 'md', 'lg'] as const).map((fs) => (
                  <button
                    key={fs}
                    type="button"
                    onClick={() => updatePreferences({ fontSize: fs })}
                    className={`py-1.5 rounded-md font-semibold uppercase transition-colors ${
                      preferences.fontSize === fs
                        ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {fs}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.reducedAnimations}
              onChange={(e) => updatePreferences({ reducedAnimations: e.target.checked })}
              className="rounded accent-blue-600"
            />
            Reduce banner auto-sliding and UI animations
          </label>
        </section>

        {/* Homepage Personalization */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 text-blue-600" />
              Homepage Personalization
            </h2>
            <button
              type="button"
              onClick={() =>
                updatePreferences({
                  homepageSections: DEFAULT_HOMEPAGE_SECTIONS,
                  cardsPerRow: 4,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Layout
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Products per row:
            </span>
            {([3, 4] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => updatePreferences({ cardsPerRow: cnt })}
                className={`px-3 py-1.5 rounded-lg border font-semibold ${
                  preferences.cardsPerRow === cnt
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {cnt} Columns
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {[...preferences.homepageSections]
              .sort((a, b) => a.order - b.order)
              .map((sec, idx, arr) => (
                <div
                  key={sec.id}
                  className="flex items-center justify-between px-4 py-3 text-xs bg-white dark:bg-slate-900"
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sec.enabled}
                      onChange={() => toggleSection(sec.id)}
                      className="rounded accent-blue-600"
                    />
                    <span className="font-semibold">{sec.label}</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === arr.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* Account & Preferences */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Account, Addresses & Privacy
          </h2>

          {user ? (
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-500">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-500">Mobile Number</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-500">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-500">Profile Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="w-full text-xs pt-2"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          ) : (
            <p className="text-xs text-slate-500">
              Sign in as a customer to edit profile details and saved addresses.
            </p>
          )}

          {user && user.userType === 'customer' && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Add Delivery Address
              </p>
              <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Label (Home/Work)"
                  value={newAddrLabel}
                  onChange={(e) => setNewAddrLabel(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="text"
                  placeholder="Street Address *"
                  value={newAddrLine1}
                  onChange={(e) => setNewAddrLine1(e.target.value)}
                  className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="text"
                  placeholder="City *"
                  value={newAddrCity}
                  onChange={(e) => setNewAddrCity(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Pincode *"
                    value={newAddrPin}
                    onChange={(e) => setNewAddrPin(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3 rounded-lg bg-slate-900 dark:bg-blue-600 text-white shrink-0"
                    aria-label="Add address"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Language, Currency, Notifications & Privacy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div className="space-y-2.5">
              <p className="font-semibold text-slate-600 dark:text-slate-300">
                Notification Preferences
              </p>
              {(['orders', 'deals', 'restocks', 'support'] as const).map((k) => (
                <label key={k} className="flex items-center gap-2 cursor-pointer capitalize">
                  <input
                    type="checkbox"
                    checked={preferences.notifications[k]}
                    onChange={(e) =>
                      updatePreferences({
                        notifications: {
                          ...preferences.notifications,
                          [k]: e.target.checked,
                        },
                      })
                    }
                    className="rounded accent-blue-600"
                  />
                  {k} updates
                </label>
              ))}
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Language
                  </label>
                  <select
                    value={preferences.language}
                    onChange={(e) =>
                      updatePreferences({ language: e.target.value as 'en-IN' | 'hi-IN' })
                    }
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">हिन्दी (India)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Currency
                  </label>
                  <select
                    value={preferences.currency}
                    disabled
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                  >
                    <option value="INR">INR (₹)</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferences.privacy.saveBrowsingHistory}
                  onChange={(e) =>
                    updatePreferences({
                      privacy: {
                        ...preferences.privacy,
                        saveBrowsingHistory: e.target.checked,
                      },
                    })
                  }
                  className="rounded accent-blue-600"
                />
                Save recently viewed history
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={clearBrowsingHistory}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Recently Viewed History
                </button>
                {firebaseUser ? (
                  <button
                    type="button"
                    onClick={() => void disconnectFirebaseGoogle()}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-medium"
                  >
                    Disconnect Google ({firebaseUser.email})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void connectFirebaseGoogle()}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white font-medium"
                  >
                    Connect Google for Firestore Sync
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </CustomerShell>
  );
}
