'use client';

import React, { useState } from 'react';
import { StaffShell } from '@/components/StaffShell';
import { useStore } from '@/context/StoreContext';

export default function StaffSettingsPage() {
  const {
    user,
    staffTheme,
    setStaffTheme,
    homepageSettings,
    updateHomepageSettings,
    staffActivity,
  } = useStore();

  const [storeName, setStoreName] = useState(homepageSettings.storeName);
  const [announcement, setAnnouncement] = useState(homepageSettings.announcement);
  const [freeThreshold, setFreeThreshold] = useState(homepageSettings.freeDeliveryThreshold);
  const [deliveryFee, setDeliveryFee] = useState(homepageSettings.deliveryFee);

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateHomepageSettings({
      ...homepageSettings,
      storeName,
      announcement,
      freeDeliveryThreshold: Number(freeThreshold),
      deliveryFee: Number(deliveryFee),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <StaffShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold">Staff Settings, Storefront Branding & Audit Logs</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Staff theme preferences apply exclusively to this dashboard and never override customer appearance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 text-xs">
            <h2 className="font-display text-base font-bold">Staff Profile & Dashboard Theme</h2>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 space-y-1">
              <p className="font-semibold text-sm">{user?.name}</p>
              <p className="text-slate-500">
                {user?.email} · Role: {user?.role}
              </p>
            </div>
            <div>
              <label className="font-semibold block mb-1.5">Staff Dashboard Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setStaffTheme(t)}
                    className={`h-9 rounded-lg border font-semibold capitalize ${
                      staffTheme === t
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 text-xs">
            <h2 className="font-display text-base font-bold">Website Branding & Delivery Rules</h2>
            <form onSubmit={handleSaveStoreSettings} className="space-y-3">
              <div>
                <label className="font-semibold block mb-1">Storefront Name</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Top Announcement Banner</label>
                <input
                  type="text"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Free Delivery Threshold (₹)</label>
                  <input
                    type="number"
                    value={freeThreshold}
                    onChange={(e) => setFreeThreshold(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Standard Delivery Fee (₹)</label>
                  <input
                    type="number"
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
              >
                Save Website Settings
              </button>
            </form>
          </section>
        </div>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold">Staff Activity & Security Audit Logs</h2>
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {staffActivity.map((act) => (
                  <tr key={act.id}>
                    <td className="px-4 py-3 font-semibold">{act.staffName}</td>
                    <td className="px-4 py-3">{act.action}</td>
                    <td className="px-4 py-3 text-slate-500">{act.details}</td>
                    <td className="px-4 py-3 font-mono-num text-slate-400">
                      {new Date(act.createdAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </StaffShell>
  );
}
