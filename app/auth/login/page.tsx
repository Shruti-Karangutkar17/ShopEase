'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowRight, KeyRound, Info } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { useStore } from '@/context/StoreContext';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { login, clerkConfigured } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forgot Password flow
  const [forgotMode, setForgotMode] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [resetPreview, setResetPreview] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(email, password, 'customer');
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Unable to sign in.');
      return;
    }
    router.push('/');
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotMsg('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'ShopEase-Client' },
      body: JSON.stringify({ action: 'forgot-password', email }),
    });
    const data = await res.json();
    setForgotMsg(data.message || 'Reset code generated.');
    if (data.resetCodePreview) setResetPreview(data.resetCodePreview);
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotMsg('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'ShopEase-Client' },
      body: JSON.stringify({ action: 'reset-password', email, code: resetCode, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setForgotMsg(data.error || 'Reset failed.');
      return;
    }
    setForgotMode(false);
    setPassword(newPassword);
    setForgotMsg('Password updated. You can now sign in.');
  };

  return (
    <CustomerShell>
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold">Customer Sign In</h1>
            <p className="text-xs text-slate-500">
              Sign in to manage orders, wishlists, addresses, and personalized storefront settings.
            </p>
          </div>

          {!clerkConfigured && (
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 flex gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
              <div>
                <p className="font-semibold">Preview Session Auth Active</p>
                <p className="mt-0.5 opacity-90">
                  Clerk API keys are not set in environment variables yet. Server-signed preview sessions are active; visit{' '}
                  <Link href="/setup" className="underline font-semibold">Setup Guide</Link> to connect Clerk.
                </p>
              </div>
            </div>
          )}

          {!forgotMode ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="font-semibold text-slate-600 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav.mehta@example.in"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-blue-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-10 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Demo Customer Quick Fill
                </p>
                <p className="text-slate-500">
                  Email: <code className="font-mono-num">aarav.mehta@example.in</code> · Password:{' '}
                  <code className="font-mono-num">Customer@123</code>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('aarav.mehta@example.in');
                    setPassword('Customer@123');
                  }}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Fill demo customer credentials
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  Reset Password
                </h2>
                <button
                  type="button"
                  onClick={() => setForgotMode(false)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Back to login
                </button>
              </div>

              <form onSubmit={handleRequestReset} className="flex gap-2 text-xs">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Account email"
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  className="px-3 h-9 rounded-lg bg-slate-900 dark:bg-blue-600 text-white font-semibold"
                >
                  Send Code
                </button>
              </form>

              {resetPreview && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  Preview Reset Code: <strong className="font-mono-num">{resetPreview}</strong>
                </p>
              )}

              <form onSubmit={handleConfirmReset} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="6-digit reset code"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  className="w-full h-9 rounded-lg bg-blue-600 text-white font-semibold"
                >
                  Update Password
                </button>
              </form>
              {forgotMsg && <p className="text-xs text-blue-600">{forgotMsg}</p>}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <Link href="/auth/register" className="text-blue-600 font-semibold hover:underline">
              Create Customer Account
            </Link>
            <Link href="/staff/login" className="text-slate-500 hover:text-slate-900 dark:hover:text-white">
              Staff Login →
            </Link>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
}
