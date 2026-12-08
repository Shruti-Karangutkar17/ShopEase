'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  LifeBuoy,
  Users,
  LayoutTemplate,
  FileSpreadsheet,
  UserCog,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Sun,
  Moon,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ThemeSync } from './ThemeSync';

const NAV_LINKS = [
  { href: '/staff', label: 'Overview', icon: LayoutDashboard, roles: ['Admin', 'Product Manager', 'Order Manager', 'Support Staff', 'Delivery Staff'] },
  { href: '/staff/products', label: 'Products', icon: Package, roles: ['Admin', 'Product Manager'] },
  { href: '/staff/inventory', label: 'Inventory', icon: Boxes, roles: ['Admin', 'Product Manager'] },
  { href: '/staff/orders', label: 'Orders & Delivery', icon: ShoppingCart, roles: ['Admin', 'Order Manager', 'Delivery Staff'] },
  { href: '/staff/support', label: 'Returns & Support', icon: LifeBuoy, roles: ['Admin', 'Support Staff'] },
  { href: '/staff/customers', label: 'Customers', icon: Users, roles: ['Admin', 'Order Manager', 'Support Staff'] },
  { href: '/staff/homepage', label: 'Homepage & Banners', icon: LayoutTemplate, roles: ['Admin', 'Product Manager'] },
  { href: '/staff/import-export', label: 'Import / Export', icon: FileSpreadsheet, roles: ['Admin', 'Product Manager', 'Order Manager'] },
  { href: '/staff/team', label: 'Staff & Roles', icon: UserCog, roles: ['Admin'] },
  { href: '/staff/settings', label: 'Settings & Logs', icon: Settings, roles: ['Admin', 'Product Manager', 'Order Manager', 'Support Staff', 'Delivery Staff'] },
];

export function StaffShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authReady, logout, staffTheme, setStaffTheme } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-sm text-slate-500">
        Verifying staff session...
      </div>
    );
  }

  if (!user || user.userType !== 'staff') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <ThemeSync />
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold">Staff Authorization Required</h1>
          <p className="text-xs text-slate-500">
            This management dashboard is restricted to authorized ShopEase staff accounts.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/staff/login"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              Staff Login
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              Customer Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allowedLinks = NAV_LINKS.filter((l) => l.roles.includes(user.role));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div>
          <span className="font-display font-bold text-lg text-slate-900 dark:text-white block leading-none">
            ShopEase
          </span>
          <span className="text-[11px] text-slate-500">Operations Console</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {allowedLinks.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <div className="text-xs">
          <p className="font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
          <p className="text-slate-500 truncate">{user.role}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Storefront
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push('/staff/login');
            }}
            className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      <ThemeSync />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open staff menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ShopEase Staff /{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {allowedLinks.find((l) => l.href === pathname)?.label || 'Dashboard'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStaffTheme(staffTheme === 'dark' ? 'light' : 'dark')}
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Toggle Staff Dashboard Theme"
              aria-label="Toggle staff theme"
            >
              {staffTheme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>
            <Link
              href="/staff/products"
              className="px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap"
            >
              Manage Catalog
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
