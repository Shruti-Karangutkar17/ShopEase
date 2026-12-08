'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  X,
  Search,
  MapPin,
  Heart,
  ShoppingCart,
  User,
  Home,
  Grid,
  Package,
  ArrowLeftRight,
  Truck,
  RotateCcw,
  MessageSquareWarning,
  HelpCircle,
  Settings,
  Bell,
  LogOut,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ThemeSync } from './ThemeSync';

const LOCATIONS = [
  'Mumbai 400001',
  'Bengaluru 560038',
  'New Delhi 110024',
  'Pune 411001',
  'Hyderabad 500033',
  'Chennai 600028',
  'Kolkata 700019',
  'Ahmedabad 380015',
];

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    cart,
    wishlists,
    compareIds,
    notifications,
    products,
    homepageSettings,
    deliveryLocation,
    setDeliveryLocation,
    logout,
    preferences,
  } = useStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);
  const activeUserId = user?.uid || 'guest-default';
  const wishlistCount = useMemo(
    () => wishlists.filter((w) => w.userId === activeUserId).length,
    [wishlists, activeUserId]
  );
  const unreadNotifications = useMemo(
    () => notifications.filter((n) => n.userId === activeUserId && !n.read).length,
    [notifications, activeUserId]
  );

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.status === 'active' &&
          (p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [searchQuery, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/products', label: 'All Categories', icon: Grid },
    { href: '/orders', label: 'My Orders', icon: Package },
    { href: '/wishlist', label: 'Wishlist', icon: Heart, badge: wishlistCount },
    { href: '/cart', label: 'Cart', icon: ShoppingCart, badge: cartCount },
    { href: '/compare', label: 'Compare Products', icon: ArrowLeftRight, badge: compareIds.length },
    { href: '/track', label: 'Track My Order', icon: Truck },
    { href: '/returns', label: 'Returns and Replacements', icon: RotateCcw },
    { href: '/complaints', label: 'Complaints and Support', icon: MessageSquareWarning },
    { href: '/help', label: 'Help Center', icon: HelpCircle },
    { href: '/settings', label: 'Settings', icon: Settings },
    { href: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
  ];

  const isCompact = preferences.density === 'compact';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      <ThemeSync />

      {/* Slim dismissible announcement strip */}
      {!bannerDismissed && homepageSettings.announcement && (
        <div className="bg-slate-900 dark:bg-slate-950 text-slate-100 text-xs px-4 py-2 flex items-center justify-between border-b border-slate-800">
          <div className="max-w-7xl mx-auto flex-1 text-center truncate px-4">
            {homepageSettings.announcement}
          </div>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            className="text-slate-400 hover:text-white shrink-0"
            aria-label="Dismiss announcement"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Primary Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center gap-3 lg:gap-5">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            href="/"
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {homepageSettings.storeName || 'ShopEase'}
          </Link>

          {/* Delivery Location Selector */}
          <div className="relative hidden md:block shrink-0">
            <button
              type="button"
              onClick={() => setLocOpen((o) => !o)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="font-medium">{deliveryLocation}</span>
            </button>
            {locOpen && (
              <div className="absolute left-0 mt-1.5 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-1.5 z-50">
                <p className="px-2.5 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Select Delivery Location
                </p>
                {LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setDeliveryLocation(loc);
                      setLocOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                      deliveryLocation === loc
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 max-w-2xl">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands, or categories..."
                className="w-full h-10 pl-10 pr-20 rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
              >
                Search
              </button>
            </form>

            {searchFocused && searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-50">
                {searchSuggestions.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.id}`}
                    className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {p.brand} · {p.category}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums shrink-0 ml-3">
                      ₹{p.sellingPrice.toLocaleString('en-IN')}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/wishlist"
              className="relative w-10 h-10 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative w-10 h-10 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <Link
                href={user.userType === 'staff' ? '/staff' : '/settings'}
                className="inline-flex items-center gap-2 h-10 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-medium transition-colors whitespace-nowrap"
              >
                <User className="w-4 h-4 text-blue-600" />
                <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Slide-out Customer Sidebar Drawer with Fixed Bottom Account Area */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="px-5 h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                ShopEase Menu
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Navigation Links */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="text-xs font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
                <Link
                  href="/staff/login"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Staff / Admin Portal
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>
            </nav>

            {/* Fixed Bottom Account Area */}
            <div className="shrink-0 p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {user.photoUrl ? (
                      <img
                        src={user.photoUrl}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-semibold flex items-center justify-center shrink-0">
                        {user.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/settings"
                      onClick={() => setSidebarOpen(false)}
                      className="flex-1 text-center py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-white dark:hover:bg-slate-800 transition-colors"
                    >
                      Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        void logout();
                        setSidebarOpen(false);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    onClick={() => setSidebarOpen(false)}
                    className="flex-1 text-center py-2 px-3 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Customer Sign In
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setSidebarOpen(false)}
                    className="flex-1 text-center py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${isCompact ? 'text-[14px]' : ''}`}>{children}</main>

      {/* Clean Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-16">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div className="col-span-2 md:col-span-1 space-y-2">
            <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
              ShopEase
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Modern retail platform built with Next.js, Firebase Firestore & Storage, and Clerk-ready role-based authentication.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs">Shop</p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li><Link href="/products" className="hover:text-blue-600">All Categories</Link></li>
              <li><Link href="/compare" className="hover:text-blue-600">Compare Products</Link></li>
              <li><Link href="/wishlist" className="hover:text-blue-600">Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-blue-600">Shopping Cart</Link></li>
            </ul>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs">Customer Care</p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li><Link href="/orders" className="hover:text-blue-600">My Orders</Link></li>
              <li><Link href="/track" className="hover:text-blue-600">Track Order</Link></li>
              <li><Link href="/returns" className="hover:text-blue-600">Returns & Replacements</Link></li>
              <li><Link href="/complaints" className="hover:text-blue-600">Complaints & Support</Link></li>
              <li><Link href="/help" className="hover:text-blue-600">Help Center</Link></li>
            </ul>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs">Operations & Setup</p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li><Link href="/staff/login" className="hover:text-blue-600">Staff / Admin Login</Link></li>
              <li><Link href="/staff" className="hover:text-blue-600">Staff Dashboard</Link></li>
              <li><Link href="/settings" className="hover:text-blue-600">Customer Settings</Link></li>
              <li><Link href="/setup" className="hover:text-blue-600">Clerk & Firebase Setup</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 dark:border-slate-800 py-4 px-4 lg:px-6 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 max-w-[1440px] mx-auto">
          <span>© 2026 ShopEase Commerce. Simulated payments & demo fulfillment enabled.</span>
          <span>Delivering across {deliveryLocation}</span>
        </div>
      </footer>
    </div>
  );
}
