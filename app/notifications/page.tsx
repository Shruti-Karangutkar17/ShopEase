'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Bell, Check } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { useStore } from '@/context/StoreContext';

export default function NotificationsPage() {
  const { notifications, user, markNotificationRead } = useStore();
  const activeUserId = user?.uid || 'guest-default';

  const items = useMemo(() => {
    const mine = notifications.filter((n) => n.userId === activeUserId);
    return mine.length > 0 ? mine : notifications;
  }, [notifications, activeUserId]);

  return (
    <CustomerShell>
      <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-blue-600" />
            Notifications
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Order updates, delivery alerts, and personalized deal notices
          </p>
        </div>

        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                n.read
                  ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  : 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900'
              }`}
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {new Date(n.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Link
                    href={n.link}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-medium"
                  >
                    View
                  </Link>
                )}
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Mark read"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </CustomerShell>
  );
}
