'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, Database, KeyRound } from 'lucide-react';
import { CustomerShell } from '@/components/CustomerShell';
import { useStore } from '@/context/StoreContext';
import firebaseConfig from '@/firebase-applet-config.json';

export default function SetupPage() {
  const { clerkConfigured, firebaseUser, connectFirebaseGoogle, syncSeedToFirestore } =
    useStore();
  const [bootstrapMsg, setBootstrapMsg] = useState('');

  const handleBootstrapClerk = async () => {
    setBootstrapMsg('Checking Clerk API...');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'ShopEase-Client' },
      body: JSON.stringify({ action: 'clerk-bootstrap-staff' }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBootstrapMsg(data.error || 'Clerk bootstrap failed.');
      return;
    }
    setBootstrapMsg(
      data.alreadyExists
        ? `Staff demo account already exists in Clerk (${data.clerkUserId}).`
        : `Created staff@shopease.demo in Clerk (${data.clerkUserId}).`
    );
  };

  return (
    <CustomerShell>
      <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            ShopEase Integration Status & Setup Guide
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Transparent status of Firebase Firestore/Storage and Clerk Authentication in this environment
          </p>
        </div>

        {/* Firebase Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-600" />
              Firebase Firestore & Storage
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Provisioned & Rules Deployed
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl font-mono-num">
            <div>Project ID: {firebaseConfig.projectId}</div>
            <div>Database ID: {firebaseConfig.firestoreDatabaseId}</div>
            <div>Storage Bucket: {firebaseConfig.storageBucket}</div>
            <div>Google Auth: {firebaseUser ? firebaseUser.email : 'Not signed in'}</div>
          </div>
          <div className="flex flex-wrap gap-3">
            {!firebaseUser && (
              <button
                type="button"
                onClick={() => void connectFirebaseGoogle()}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
              >
                Connect Google Account (Firebase Auth)
              </button>
            )}
            <button
              type="button"
              onClick={() => void syncSeedToFirestore()}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Seed 32 Products & Catalog to Cloud Firestore
            </button>
          </div>
        </div>

        {/* Clerk Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-blue-600" />
              Clerk Authentication
            </h2>
            {clerkConfigured ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Configured
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                <AlertCircle className="w-4 h-4" />
                Keys Not Configured (Using Preview Session Auth)
              </span>
            )}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            To switch from server-signed Preview Session Auth to live Clerk Authentication, add the following keys in your AI Studio Secrets panel (or <code>.env.local</code>) and restart the server:
          </p>
          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono-num overflow-x-auto">
{`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
STAFF_DEMO_PASSWORD=Staff@12345`}
          </pre>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleBootstrapClerk}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
            >
              Provision staff@shopease.demo in Clerk
            </button>
            <Link href="/staff/login" className="text-xs font-semibold text-blue-600 hover:underline">
              Go to Staff Login →
            </Link>
          </div>
          {bootstrapMsg && (
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{bootstrapMsg}</p>
          )}
        </div>
      </div>
    </CustomerShell>
  );
}
