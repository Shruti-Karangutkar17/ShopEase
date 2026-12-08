'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, Search, Truck, RotateCcw, MessageSquareWarning } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';

const FAQS = [
  {
    q: 'How do I track my ShopEase order in real time?',
    a: 'Visit the Track My Order page and enter your Order ID (e.g. ORD-2026-1006) or tracking number. You will see Confirmed, Processing, Shipped, Out for Delivery, and Delivered stages with timestamps.',
  },
  {
    q: 'What is the return and replacement policy?',
    a: 'Eligible items can be returned or replaced within 10 days of delivery via the Returns and Replacements portal. Refunds shown in this demo platform are simulated.',
  },
  {
    q: 'How do coupon codes work at checkout?',
    a: 'Enter an active coupon code such as WELCOME10, TECH1500, or PRIME500 in the Cart Order Summary before proceeding to checkout.',
  },
  {
    q: 'Can I customize my homepage sections and theme?',
    a: 'Yes. Open Customer Settings to switch Light/Dark/System mode, adjust density and font size, or enable, disable, and reorder your personal homepage sections.',
  },
  {
    q: 'Are payments real on this storefront?',
    a: 'No. Checkout uses simulated payment options for demonstration purposes only. Do not enter real bank card numbers.',
  },
];

export default function HelpPage() {
  const [query, setQuery] = useState('');
  const filtered = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <CustomerShell>
      <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8 space-y-8">
        <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <HelpCircle className="w-7 h-7 text-blue-600" />
            Help Center
          </h1>
          <p className="text-xs text-slate-500">
            Find answers about orders, delivery tracking, returns, and account preferences.
          </p>
          <div className="relative pt-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help articles..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/track"
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 space-y-1.5"
          >
            <Truck className="w-5 h-5 text-blue-600" />
            <p className="text-sm font-semibold">Track Order</p>
            <p className="text-xs text-slate-500">Check live delivery stage</p>
          </Link>
          <Link
            href="/returns"
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 space-y-1.5"
          >
            <RotateCcw className="w-5 h-5 text-blue-600" />
            <p className="text-sm font-semibold">Returns & Replacements</p>
            <p className="text-xs text-slate-500">Start a pickup request</p>
          </Link>
          <Link
            href="/complaints"
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 space-y-1.5"
          >
            <MessageSquareWarning className="w-5 h-5 text-blue-600" />
            <p className="text-sm font-semibold">Raise a Complaint</p>
            <p className="text-xs text-slate-500">Attach photos & contact support</p>
          </Link>
        </div>

        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.q}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1.5"
            >
              <h2 className="font-semibold text-sm text-slate-900 dark:text-white">{item.q}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </CustomerShell>
  );
}
