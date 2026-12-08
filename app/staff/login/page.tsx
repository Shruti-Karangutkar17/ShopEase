'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Eye, EyeOff, ArrowRight, Key } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ThemeSync } from '@/components/ThemeSync';

export default function StaffLoginPage() {
  const router = useRouter();
  const { login, clerkConfigured } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(email, password, 'staff');
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Staff sign-in failed.');
      return;
    }
    router.push('/staff');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center px-4 py-12">
      <ThemeSync />
      <div className="max-w-md w-full mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            ShopEase Operations & Admin Portal
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Staff Sign In</h1>
          <p className="text-xs text-slate-400">
            Restricted access for Admins, Product Managers, Order Managers, Support, and Delivery Staff.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2 text-xs">
          <p className="font-semibold text-white flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-amber-400" />
            Demo Staff Account Credentials
          </p>
          <div className="space-y-1 text-slate-300 font-mono-num">
            <p>Name: ShopEase Product Manager (Admin)</p>
            <p>Email: staff@shopease.demo</p>
            <p>Password: Staff@12345</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail('staff@shopease.demo');
              setPassword('Staff@12345');
            }}
            className="mt-1 inline-flex px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
          >
            Fill Staff Demo Credentials
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-300">Staff Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@shopease.demo"
              className="w-full h-10 px-3 rounded-lg border border-slate-700 bg-slate-950 text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-300">Password</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter staff password"
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-700 bg-slate-950 text-white"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-label="Toggle password visibility"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && <p className="text-rose-400 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
          >
            {submitting ? 'Signing in...' : 'Enter Staff Dashboard'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <Link href="/" className="hover:text-white">
            ← Back to Storefront
          </Link>
          <Link href="/setup" className="text-blue-400 hover:underline">
            {clerkConfigured ? 'Clerk Active' : 'Clerk Setup Guide'}
          </Link>
        </div>
      </div>
    </div>
  );
}
