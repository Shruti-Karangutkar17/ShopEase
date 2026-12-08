'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import {
  deleteProductFromFirestore,
  fetchPublicCatalogFromFirestore,
  seedCatalogToFirestoreOnce,
  subscribeToPublicProducts,
  syncProductToFirestore,
} from '@/lib/firestore-sync';
import {
  DEFAULT_CUSTOMER_PREFERENCES,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_HOMEPAGE_SETTINGS,
  SEED_PRODUCTS,
  SEED_RECENTLY_VIEWED,
  SEED_RECOMMENDATIONS,
  SEED_REVIEWS,
  SEED_WISHLISTS,
} from '@/lib/seed-data';
import type {
  Address,
  Banner,
  CartItem,
  Category,
  Complaint,
  Coupon,
  CustomerPreferences,
  HomepageSettings,
  InventoryLog,
  NotificationItem,
  Order,
  OrderStage,
  Product,
  Recommendation,
  ReturnRequest,
  Review,
  StaffActivity,
  StaffMember,
  TrackingRecord,
  UserProfile,
  UserRole,
  WishlistItem,
} from '@/types/shopease';

export interface ActiveSessionUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  userType: 'customer' | 'staff';
  emailVerified: boolean;
  mobile?: string;
  photoUrl?: string;
  dateOfBirth?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info';
}

export interface ImportExportHistoryEntry {
  id: string;
  type: 'Import' | 'Export';
  dataset: string;
  format: string;
  fileName: string;
  recordCount: number;
  staffName: string;
  status: string;
  createdAt: string;
}

interface StoreContextValue {
  loading: boolean;
  authReady: boolean;
  clerkConfigured: boolean;
  firebaseUser: FirebaseUser | null;
  user: ActiveSessionUser | null;
  activeCustomerProfile: UserProfile | null;
  preferences: CustomerPreferences;
  staffTheme: 'light' | 'dark' | 'system';
  setStaffTheme: (t: 'light' | 'dark' | 'system') => void;
  updatePreferences: (patch: Partial<CustomerPreferences>) => void;
  deliveryLocation: string;
  setDeliveryLocation: (loc: string) => void;

  // Catalog & Operations Data
  products: Product[];
  categories: Category[];
  customers: UserProfile[];
  staff: StaffMember[];
  orders: Order[];
  tracking: TrackingRecord[];
  reviews: Review[];
  wishlists: WishlistItem[];
  returns: ReturnRequest[];
  complaints: Complaint[];
  coupons: Coupon[];
  banners: Banner[];
  recommendations: Recommendation[];
  recentlyViewedIds: string[];
  inventoryLogs: InventoryLog[];
  notifications: NotificationItem[];
  homepageSettings: HomepageSettings;
  staffActivity: StaffActivity[];
  importExportHistory: ImportExportHistoryEntry[];

  // Cart & Compare
  cart: CartItem[];
  savedForLater: CartItem[];
  appliedCoupon: string;
  compareIds: string[];
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  saveForLater: (productId: string) => void;
  moveToCart: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  recordRecentlyViewed: (productId: string) => void;
  clearBrowsingHistory: () => void;

  // Auth Actions
  login: (email: string, password: string, portal: 'customer' | 'staff') => Promise<{ ok: boolean; error?: string; user?: ActiveSessionUser }>;
  register: (payload: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
    confirmPassword: string;
    photoUrl?: string;
    dateOfBirth?: string;
  }) => Promise<{ ok: boolean; error?: string; verificationCodePreview?: string }>;
  verifyEmailCode: (email: string, code: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  connectFirebaseGoogle: () => Promise<void>;
  disconnectFirebaseGoogle: () => Promise<void>;
  syncSeedToFirestore: () => Promise<void>;
  updateCustomerProfile: (patch: { name?: string; mobile?: string; photoUrl?: string; dateOfBirth?: string; addresses?: Address[] }) => Promise<void>;

  // Customer Shopping & Support Mutations
  placeOrder: (input: { address: Address; paymentMethod: string }) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  cancelCustomerOrder: (orderId: string) => Promise<{ ok: boolean; error?: string }>;
  submitReview: (productId: string, rating: number, title: string, comment: string) => Promise<void>;
  submitReturnRequest: (input: { orderId: string; productId: string; productName: string; type: 'Return' | 'Replacement'; reason: string }) => Promise<void>;
  submitComplaint: (input: { orderId?: string; subject: string; description: string; attachments: string[] }) => Promise<void>;
  markNotificationRead: (id: string) => void;

  // Staff Mutations
  upsertProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  bulkImportProducts: (products: Product[], fileName: string, format: string) => Promise<void>;
  adjustInventory: (productId: string, newStock: number, lowStockLimit: number, reason: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStage, assignedDeliveryStaff?: string, trackingNumber?: string, note?: string, location?: string) => Promise<void>;
  updateReturnStatus: (ret: ReturnRequest) => Promise<void>;
  updateComplaintStatus: (cmp: Complaint) => Promise<void>;
  upsertBanner: (banner: Banner) => Promise<void>;
  deleteBanner: (bannerId: string) => Promise<void>;
  upsertCategory: (category: Category) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  updateHomepageSettings: (settings: HomepageSettings) => Promise<void>;
  createStaffAccount: (input: { name: string; email: string; password: string; role: StaffMember['role']; department: string }) => Promise<{ ok: boolean; error?: string }>;
  toggleStaffActive: (staff: StaffMember) => Promise<void>;
  logExportHistory: (dataset: string, format: string, fileName: string, count: number) => Promise<void>;
  refreshStore: () => Promise<void>;

  // Toasts
  toasts: ToastMessage[];
  notify: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [clerkConfigured, setClerkConfigured] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<ActiveSessionUser | null>(null);
  const authTokenRef = useRef<string | null>(null);

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tracking, setTracking] = useState<TrackingRecord[]>([]);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [wishlists, setWishlists] = useState<WishlistItem[]>(SEED_WISHLISTS);
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(SEED_COUPONS);
  const [banners, setBanners] = useState<Banner[]>(SEED_BANNERS);
  const [recommendations, setRecommendations] = useState<Recommendation[]>(SEED_RECOMMENDATIONS);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(
    SEED_RECENTLY_VIEWED[0]?.productIds || []
  );
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [homepageSettings, setHomepageSettings] = useState<HomepageSettings>(SEED_HOMEPAGE_SETTINGS);
  const [staffActivity, setStaffActivity] = useState<StaffActivity[]>([]);
  const [importExportHistory, setImportExportHistory] = useState<ImportExportHistoryEntry[]>([]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedForLater, setSavedForLater] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [deliveryLocation, setDeliveryLocation] = useState('Mumbai 400001');
  const [preferences, setPreferences] = useState<CustomerPreferences>(DEFAULT_CUSTOMER_PREFERENCES);
  const [staffTheme, setStaffTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const authHeaders = useCallback(() => {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'ShopEase-Client',
    };
    if (authTokenRef.current) {
      h['Authorization'] = `Bearer ${authTokenRef.current}`;
    }
    return h;
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const [storeRes, fsCatalog] = await Promise.all([
        fetch('/api/store', { cache: 'no-store', headers: authHeaders() }),
        fetchPublicCatalogFromFirestore(),
      ]);
      if (storeRes.ok) {
        const data = await storeRes.json();
        setProducts(fsCatalog.seeded ? fsCatalog.products : data.products);
        setCategories(fsCatalog.categories.length ? fsCatalog.categories : data.categories);
        setCustomers(data.customers || []);
        setStaff(data.staff || []);
        setOrders(data.orders || []);
        setTracking(data.tracking || []);
        setReviews(fsCatalog.reviews.length ? fsCatalog.reviews : data.reviews);
        setWishlists(data.wishlists || []);
        setReturns(data.returns || []);
        setComplaints(data.complaints || []);
        setCoupons(fsCatalog.coupons.length ? fsCatalog.coupons : data.coupons);
        setBanners(fsCatalog.banners.length ? fsCatalog.banners : data.banners);
        setRecommendations(
          fsCatalog.recommendations.length ? fsCatalog.recommendations : data.recommendations
        );
        setInventoryLogs(data.inventoryLogs || []);
        setNotifications(data.notifications || []);
        setHomepageSettings(fsCatalog.homepageSettings || data.homepageSettings);
        setStaffActivity(data.staffActivity || []);
        setImportExportHistory(data.importExportHistory || []);
      }
    } catch {
      // Keep fallback seeded state
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  // Load initial auth + store
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' });
        if (res.ok && mounted) {
          const data = await res.json();
          setClerkConfigured(Boolean(data.clerkConfigured));
          if (data.user) {
            setUser(data.user);
          }
        }
      } finally {
        if (mounted) {
          setAuthReady(true);
          void refreshStore();
        }
      }
    })();

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
    });

    let unsubProducts: (() => void) | null = null;
    try {
      unsubProducts = subscribeToPublicProducts((liveProds) => {
        if (liveProds.length > 0) setProducts(liveProds);
      });
    } catch {
      // Ignore if offline
    }

    return () => {
      mounted = false;
      unsubAuth();
      if (unsubProducts) unsubProducts();
    };
  }, [refreshStore]);

  const userIdKey = user?.uid || 'guest';

  // Hydrate per-customer local UI preferences & cart
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const savedPrefs = localStorage.getItem(`shopease_prefs_${userIdKey}`);
        if (savedPrefs) {
          setPreferences({ ...DEFAULT_CUSTOMER_PREFERENCES, ...JSON.parse(savedPrefs) });
        } else {
          setPreferences(DEFAULT_CUSTOMER_PREFERENCES);
        }
        const savedCart = localStorage.getItem(`shopease_cart_${userIdKey}`);
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          setCart(Array.isArray(parsed.items) ? parsed.items : []);
          setSavedForLater(Array.isArray(parsed.saved) ? parsed.saved : []);
        }
        const savedRecent = localStorage.getItem(`shopease_recent_${userIdKey}`);
        if (savedRecent) {
          setRecentlyViewedIds(JSON.parse(savedRecent));
        }
        const savedLoc = localStorage.getItem(`shopease_loc_${userIdKey}`);
        if (savedLoc) setDeliveryLocation(savedLoc);
        const savedStaffTheme = localStorage.getItem('shopease_staff_theme');
        if (savedStaffTheme === 'light' || savedStaffTheme === 'dark' || savedStaffTheme === 'system') {
          setStaffTheme(savedStaffTheme);
        }
      } catch {
        // Ignore storage access errors
      }
    });
    return () => {
      active = false;
    };
  }, [userIdKey]);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem(
        `shopease_cart_${userIdKey}`,
        JSON.stringify({ items: cart, saved: savedForLater })
      );
    } catch {
      // ignore
    }
  }, [cart, savedForLater, userIdKey]);

  const updatePreferences = useCallback(
    (patch: Partial<CustomerPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        try {
          localStorage.setItem(`shopease_prefs_${userIdKey}`, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [userIdKey]
  );

  const handleSetStaffTheme = useCallback((t: 'light' | 'dark' | 'system') => {
    setStaffTheme(t);
    try {
      localStorage.setItem('shopease_staff_theme', t);
    } catch {
      // ignore
    }
  }, []);

  const handleSetDeliveryLocation = useCallback(
    (loc: string) => {
      setDeliveryLocation(loc);
      try {
        localStorage.setItem(`shopease_loc_${userIdKey}`, loc);
      } catch {
        // ignore
      }
    },
    [userIdKey]
  );

  const activeCustomerProfile = useMemo(() => {
    if (!user || user.userType !== 'customer') return null;
    const found = customers.find((c) => c.uid === user.uid || c.email === user.email);
    if (found) return found;
    return {
      uid: user.uid,
      fullName: user.name,
      email: user.email,
      mobile: user.mobile || '',
      photoUrl: user.photoUrl,
      dateOfBirth: user.dateOfBirth,
      role: 'customer' as const,
      emailVerified: user.emailVerified,
      addresses: [],
      preferences,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }, [user, customers, preferences]);

  // Cart Operations
  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      const prod = products.find((p) => p.id === productId);
      if (!prod || prod.stockQuantity <= 0) {
        notify('Out of stock', 'This item is currently unavailable.', 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        const nextQty = Math.min(prod.stockQuantity, (existing?.quantity || 0) + qty);
        if (existing) {
          return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i));
        }
        return [...prev, { productId, quantity: nextQty, addedAt: new Date().toISOString() }];
      });
      notify('Added to Cart', prod.name);
    },
    [products, notify]
  );

  const updateCartQty = useCallback(
    (productId: string, qty: number) => {
      const prod = products.find((p) => p.id === productId);
      if (qty <= 0) {
        setCart((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      const maxQty = prod ? prod.stockQuantity : qty;
      setCart((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(qty, maxQty) } : i))
      );
    },
    [products]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const saveForLater = useCallback((productId: string) => {
    setCart((prev) => {
      const item = prev.find((i) => i.productId === productId);
      if (item) {
        setSavedForLater((s) =>
          s.some((x) => x.productId === productId) ? s : [...s, item]
        );
      }
      return prev.filter((i) => i.productId !== productId);
    });
    notify('Saved for later');
  }, [notify]);

  const moveToCart = useCallback((productId: string) => {
    setSavedForLater((prev) => {
      const item = prev.find((i) => i.productId === productId);
      if (item) {
        setCart((c) => (c.some((x) => x.productId === productId) ? c : [...c, item]));
      }
      return prev.filter((i) => i.productId !== productId);
    });
    notify('Moved to Cart');
  }, [notify]);

  const applyCoupon = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      if (!clean) {
        setAppliedCoupon('');
        return { ok: true, message: 'Coupon removed.' };
      }
      const found = coupons.find((c) => c.code === clean && c.active);
      if (!found) {
        return { ok: false, message: 'Invalid or expired coupon code.' };
      }
      const subtotal = cart.reduce((sum, item) => {
        const p = products.find((x) => x.id === item.productId);
        return sum + (p ? p.sellingPrice * item.quantity : 0);
      }, 0);
      if (subtotal < found.minOrderAmount) {
        return {
          ok: false,
          message: `Minimum order ₹${found.minOrderAmount.toLocaleString('en-IN')} required for ${found.code}.`,
        };
      }
      setAppliedCoupon(found.code);
      return { ok: true, message: `Coupon ${found.code} applied.` };
    },
    [coupons, cart, products]
  );

  const activeUserId = user?.uid || 'guest-default';

  const isWishlisted = useCallback(
    (productId: string) =>
      wishlists.some((w) => w.userId === activeUserId && w.productId === productId),
    [wishlists, activeUserId]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const exists = wishlists.find(
        (w) => w.userId === activeUserId && w.productId === productId
      );
      const delta = exists ? -1 : 1;
      setWishlists((prev) =>
        exists
          ? prev.filter((w) => !(w.userId === activeUserId && w.productId === productId))
          : [
              ...prev,
              {
                id: `wish-${Date.now()}`,
                userId: activeUserId,
                productId,
                createdAt: new Date().toISOString(),
              },
            ]
      );
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, likeCount: Math.max(0, p.likeCount + delta) } : p
        )
      );
      void fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'toggle-like', productId, delta }),
      });
      notify(exists ? 'Removed from Wishlist' : 'Added to Wishlist');
    },
    [wishlists, activeUserId, authHeaders, notify]
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) return prev.filter((id) => id !== productId);
        if (prev.length >= 4) {
          notify('Compare Limit', 'You can compare up to 4 products at a time.', 'info');
          return prev;
        }
        return [...prev, productId];
      });
    },
    [notify]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const saveBrowsingHistory = preferences.privacy.saveBrowsingHistory;

  const recordRecentlyViewed = useCallback(
    (productId: string) => {
      if (!saveBrowsingHistory) return;
      setRecentlyViewedIds((prev) => {
        const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 12);
        try {
          localStorage.setItem(`shopease_recent_${userIdKey}`, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [saveBrowsingHistory, userIdKey]
  );

  const clearBrowsingHistory = useCallback(() => {
    setRecentlyViewedIds([]);
    try {
      localStorage.removeItem(`shopease_recent_${userIdKey}`);
    } catch {
      // ignore
    }
    notify('Browsing history cleared');
  }, [userIdKey, notify]);

  // Auth Actions
  const login = useCallback(
    async (email: string, password: string, portal: 'customer' | 'staff') => {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'login', email, password, portal }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Login failed.' };
      authTokenRef.current = data.token;
      setUser(data.user);
      await refreshStore();
      notify(`Welcome back, ${data.user.name}`);
      return { ok: true, user: data.user };
    },
    [authHeaders, refreshStore, notify]
  );

  const register = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      mobile: string;
      password: string;
      confirmPassword: string;
      photoUrl?: string;
      dateOfBirth?: string;
    }) => {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'register', ...payload }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Registration failed.' };
      authTokenRef.current = data.token;
      setUser(data.user);
      if (data.profile) {
        setCustomers((prev) => [data.profile, ...prev]);
        await fetch('/api/store', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ op: 'upsert-customer', customer: data.profile }),
        });
      }
      await refreshStore();
      notify('Account Created', 'Verify your email with the preview code to complete setup.');
      return { ok: true, verificationCodePreview: data.verificationCodePreview };
    },
    [authHeaders, refreshStore, notify]
  );

  const verifyEmailCode = useCallback(
    async (email: string, code: string) => {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'verify-email', email, code }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Verification failed.' };
      if (data.token) authTokenRef.current = data.token;
      if (data.user) setUser(data.user);
      await refreshStore();
      notify('Email Verified', 'Your ShopEase account is now verified.');
      return { ok: true };
    },
    [authHeaders, refreshStore, notify]
  );

  const logout = useCallback(async () => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ action: 'logout' }),
    });
    authTokenRef.current = null;
    setUser(null);
    await refreshStore();
    notify('Signed out');
  }, [authHeaders, refreshStore, notify]);

  const connectFirebaseGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    setFirebaseUser(result.user);
    notify('Google Account Connected', result.user.email || 'Firebase sync active.');
    await seedCatalogToFirestoreOnce().catch(() => null);
  }, [notify]);

  const disconnectFirebaseGoogle = useCallback(async () => {
    await signOut(auth);
    setFirebaseUser(null);
    notify('Firebase Google session disconnected');
  }, [notify]);

  const syncSeedToFirestore = useCallback(async () => {
    const res = await seedCatalogToFirestoreOnce();
    if (res.ok) {
      notify('Firestore Synced', res.message);
      await refreshStore();
    } else {
      notify('Sync Notice', res.message, 'info');
    }
  }, [notify, refreshStore]);

  const updateCustomerProfile = useCallback(
    async (patch: {
      name?: string;
      mobile?: string;
      photoUrl?: string;
      dateOfBirth?: string;
      addresses?: Address[];
    }) => {
      if (!user) return;
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'update-profile', ...patch }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.token) authTokenRef.current = data.token;
        if (data.user) setUser(data.user);
      }
      const current = activeCustomerProfile;
      if (current) {
        const updated: UserProfile = {
          ...current,
          fullName: patch.name ?? current.fullName,
          mobile: patch.mobile ?? current.mobile,
          photoUrl: patch.photoUrl ?? current.photoUrl,
          dateOfBirth: patch.dateOfBirth ?? current.dateOfBirth,
          addresses: patch.addresses ?? current.addresses,
          updatedAt: new Date().toISOString(),
        };
        setCustomers((prev) => prev.map((c) => (c.uid === updated.uid ? updated : c)));
        await fetch('/api/store', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ op: 'upsert-customer', customer: updated }),
        });
      }
      notify('Profile updated');
    },
    [user, activeCustomerProfile, authHeaders, notify]
  );

  // Checkout & Customer Actions
  const placeOrder = useCallback(
    async ({ address, paymentMethod }: { address: Address; paymentMethod: string }) => {
      if (cart.length === 0) return { ok: false, error: 'Your cart is empty.' };
      const items = cart
        .map((c) => {
          const p = products.find((x) => x.id === c.productId);
          if (!p) return null;
          return {
            productId: p.id,
            name: p.name,
            brand: p.brand,
            image: p.images[0],
            price: p.sellingPrice,
            quantity: c.quantity,
          };
        })
        .filter(Boolean) as Order['items'];

      const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
      const couponObj = coupons.find((c) => c.code === appliedCoupon && c.active);
      let discount = 0;
      if (couponObj && subtotal >= couponObj.minOrderAmount) {
        discount =
          couponObj.discountType === 'percent'
            ? Math.min(
                couponObj.maxDiscount || Infinity,
                Math.round((subtotal * couponObj.discountValue) / 100)
              )
            : couponObj.discountValue;
      }
      const deliveryCharge =
        subtotal >= homepageSettings.freeDeliveryThreshold ? 0 : homepageSettings.deliveryFee;
      const total = Math.max(0, subtotal - discount + deliveryCharge);
      const now = new Date().toISOString();
      const orderId = `ORD-2026-${Math.floor(1020 + Math.random() * 8900)}`;
      const trackingNumber = `SE-TRK-${Math.floor(880200 + Math.random() * 99999)}`;
      const expectedDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

      const newOrder: Order = {
        id: orderId,
        userId: activeUserId,
        customerName: user?.name || address.recipientName,
        customerEmail: user?.email || 'guest@shopease.demo',
        items,
        subtotal,
        discount,
        deliveryCharge,
        total,
        couponCode: couponObj?.code || '',
        shippingAddress: address,
        paymentMethod,
        paymentStatus: paymentMethod.includes('Cash') ? 'Cash on Delivery' : 'Demo Paid',
        status: 'Confirmed',
        trackingNumber,
        assignedDeliveryStaff: 'Kiran Rao',
        expectedDelivery: expectedDate,
        createdAt: now,
        updatedAt: now,
      };

      const newTracking: TrackingRecord = {
        orderId,
        userId: activeUserId,
        trackingNumber,
        currentStage: 'Confirmed',
        expectedDelivery: expectedDate,
        events: [
          {
            stage: 'Confirmed',
            note: 'Order placed and confirmed (Demo Checkout).',
            location: 'ShopEase Fulfillment Center',
            timestamp: now,
            updatedBy: 'System',
          },
        ],
        updatedAt: now,
      };

      const res = await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'place-order', order: newOrder, tracking: newTracking }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Checkout failed.' };
      const savedOrder: Order = data.order || newOrder;

      setOrders((prev) => [savedOrder, ...prev]);
      setTracking((prev) => [newTracking, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          const bought = items.find((i) => i.productId === p.id);
          return bought
            ? {
                ...p,
                stockQuantity: Math.max(0, p.stockQuantity - bought.quantity),
                soldCount: p.soldCount + bought.quantity,
              }
            : p;
        })
      );
      setCart([]);
      setAppliedCoupon('');
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          userId: activeUserId,
          title: 'Order Confirmed',
          message: `${orderId} placed successfully. Tracking #${trackingNumber}.`,
          read: false,
          link: '/track',
          createdAt: now,
        },
        ...prev,
      ]);
      notify('Order Confirmed', `${orderId} · Tracking ${trackingNumber}`);
      return { ok: true, order: newOrder };
    },
    [cart, products, coupons, appliedCoupon, homepageSettings, activeUserId, user, authHeaders, notify]
  );

  const cancelCustomerOrder = useCallback(
    async (orderId: string) => {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'cancel-order', orderId }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Unable to cancel order.' };
      await refreshStore();
      notify('Order Cancelled', `${orderId} cancelled and simulated refund initiated.`);
      return { ok: true };
    },
    [authHeaders, refreshStore, notify]
  );

  const submitReview = useCallback(
    async (productId: string, rating: number, title: string, comment: string) => {
      const rev: Review = {
        id: `rev-${Date.now()}`,
        productId,
        userId: activeUserId,
        userName: user?.name || 'Verified Shopper',
        rating,
        title,
        comment,
        verifiedPurchase: orders.some(
          (o) => o.userId === activeUserId && o.items.some((i) => i.productId === productId)
        ),
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => [rev, ...prev]);
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'create-review', review: rev }),
      });
      await refreshStore();
      notify('Review Published', 'Thank you for sharing your feedback.');
    },
    [activeUserId, user, orders, authHeaders, refreshStore, notify]
  );

  const submitReturnRequest = useCallback(
    async (input: {
      orderId: string;
      productId: string;
      productName: string;
      type: 'Return' | 'Replacement';
      reason: string;
    }) => {
      const now = new Date().toISOString();
      const ret: ReturnRequest = {
        id: `RET-${Math.floor(400 + Math.random() * 599)}`,
        userId: activeUserId,
        customerName: user?.name || 'Customer',
        orderId: input.orderId,
        productId: input.productId,
        productName: input.productName,
        type: input.type,
        reason: input.reason,
        status: 'Pending',
        refundStatus: 'Under review (Simulated)',
        assignedTo: 'Neha Kulkarni',
        staffResponse: '',
        createdAt: now,
        updatedAt: now,
      };
      setReturns((prev) => [ret, ...prev]);
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'create-return', returnRequest: ret }),
      });
      notify(`${input.type} Request Submitted`, `${ret.id} is pending staff review.`);
    },
    [activeUserId, user, authHeaders, notify]
  );

  const submitComplaint = useCallback(
    async (input: {
      orderId?: string;
      subject: string;
      description: string;
      attachments: string[];
    }) => {
      const now = new Date().toISOString();
      const cmp: Complaint = {
        id: `CMP-${Math.floor(600 + Math.random() * 399)}`,
        userId: activeUserId,
        customerName: user?.name || 'Customer',
        orderId: input.orderId || '',
        subject: input.subject,
        description: input.description,
        attachments: input.attachments,
        status: 'Open',
        assignedTo: 'Neha Kulkarni',
        staffResponse: '',
        internalNotes: '',
        createdAt: now,
        updatedAt: now,
      };
      setComplaints((prev) => [cmp, ...prev]);
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'create-complaint', complaint: cmp }),
      });
      notify('Support Ticket Created', `${cmp.id} has been logged.`);
    },
    [activeUserId, user, authHeaders, notify]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  // Staff Operations
  const upsertProduct = useCallback(
    async (product: Product) => {
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        return exists
          ? prev.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev];
      });
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'upsert-product', product }),
      });
      await syncProductToFirestore(product).catch(() => null);
      notify('Product Saved', product.name);
    },
    [authHeaders, notify]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'delete-product', productId }),
      });
      await deleteProductFromFirestore(productId).catch(() => null);
      notify('Product Deleted', productId);
    },
    [authHeaders, notify]
  );

  const bulkImportProducts = useCallback(
    async (incoming: Product[], fileName: string, format: string) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'bulk-import-products', products: incoming }),
      });
      const entry: ImportExportHistoryEntry = {
        id: `ie-${Date.now()}`,
        type: 'Import',
        dataset: 'Products',
        format,
        fileName,
        recordCount: incoming.length,
        staffName: user?.name || 'Staff',
        status: 'Completed',
        createdAt: new Date().toISOString(),
      };
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'log-import-export', entry }),
      });
      await refreshStore();
      notify('Bulk Import Complete', `${incoming.length} products imported.`);
    },
    [authHeaders, user, refreshStore, notify]
  );

  const adjustInventory = useCallback(
    async (productId: string, newStock: number, lowStockLimit: number, reason: string) => {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'adjust-stock', productId, newStock, lowStockLimit, reason }),
      });
      if (res.ok) {
        await refreshStore();
        notify('Inventory Updated', `Stock set to ${newStock}.`);
      }
    },
    [authHeaders, refreshStore, notify]
  );

  const updateOrderStatus = useCallback(
    async (
      orderId: string,
      status: OrderStage,
      assignedDeliveryStaff?: string,
      trackingNumber?: string,
      note?: string,
      location?: string
    ) => {
      const existingOrder = orders.find((o) => o.id === orderId);
      const existingTrk = tracking.find((t) => t.orderId === orderId);
      if (!existingOrder) return;
      const now = new Date().toISOString();
      const updatedOrder: Order = {
        ...existingOrder,
        status,
        assignedDeliveryStaff: assignedDeliveryStaff ?? existingOrder.assignedDeliveryStaff,
        trackingNumber: trackingNumber ?? existingOrder.trackingNumber,
        updatedAt: now,
      };
      const updatedTracking: TrackingRecord = {
        orderId,
        userId: existingOrder.userId,
        trackingNumber: updatedOrder.trackingNumber,
        currentStage: status,
        expectedDelivery: existingOrder.expectedDelivery,
        events: [
          ...(existingTrk?.events || []),
          {
            stage: status,
            note: note || `Stage updated to ${status}.`,
            location: location || existingOrder.shippingAddress.city,
            timestamp: now,
            updatedBy: user?.name || 'Staff',
          },
        ],
        updatedAt: now,
      };

      await Promise.all([
        fetch('/api/store', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ op: 'update-order', order: updatedOrder }),
        }),
        fetch('/api/store', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ op: 'update-tracking', tracking: updatedTracking }),
        }),
      ]);
      await refreshStore();
      notify('Order & Tracking Updated', `${orderId} → ${status}`);
    },
    [orders, tracking, user, authHeaders, refreshStore, notify]
  );

  const updateReturnStatus = useCallback(
    async (ret: ReturnRequest) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'update-return', returnRequest: ret }),
      });
      await refreshStore();
      notify('Return Request Updated', `${ret.id} → ${ret.status}`);
    },
    [authHeaders, refreshStore, notify]
  );

  const updateComplaintStatus = useCallback(
    async (cmp: Complaint) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'update-complaint', complaint: cmp }),
      });
      await refreshStore();
      notify('Complaint Updated', `${cmp.id} → ${cmp.status}`);
    },
    [authHeaders, refreshStore, notify]
  );

  const upsertBanner = useCallback(
    async (banner: Banner) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'upsert-banner', banner }),
      });
      await refreshStore();
      notify('Banner Saved', banner.title);
    },
    [authHeaders, refreshStore, notify]
  );

  const deleteBanner = useCallback(
    async (bannerId: string) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'delete-banner', bannerId }),
      });
      await refreshStore();
      notify('Banner Removed');
    },
    [authHeaders, refreshStore, notify]
  );

  const upsertCategory = useCallback(
    async (category: Category) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'upsert-category', category }),
      });
      await refreshStore();
      notify('Category Saved', category.name);
    },
    [authHeaders, refreshStore, notify]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'delete-category', categoryId }),
      });
      await refreshStore();
      notify('Category Deleted');
    },
    [authHeaders, refreshStore, notify]
  );

  const updateHomepageSettings = useCallback(
    async (settings: HomepageSettings) => {
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'update-homepage-settings', settings }),
      });
      await refreshStore();
      notify('Homepage Layout Updated');
    },
    [authHeaders, refreshStore, notify]
  );

  const createStaffAccount = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      role: StaffMember['role'];
      department: string;
    }) => {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'create-staff', ...input }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Failed to create staff account.' };
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'upsert-staff', staff: data.staff }),
      });
      await refreshStore();
      notify('Staff Account Created', `${input.name} (${input.role})`);
      return { ok: true };
    },
    [authHeaders, refreshStore, notify]
  );

  const toggleStaffActive = useCallback(
    async (member: StaffMember) => {
      const updated = { ...member, active: !member.active, updatedAt: new Date().toISOString() };
      await Promise.all([
        fetch('/api/auth', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            action: 'toggle-staff-status',
            email: member.email,
            active: updated.active,
          }),
        }),
        fetch('/api/store', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ op: 'upsert-staff', staff: updated }),
        }),
      ]);
      await refreshStore();
      notify('Staff Status Updated', `${member.name} is now ${updated.active ? 'Active' : 'Inactive'}.`);
    },
    [authHeaders, refreshStore, notify]
  );

  const logExportHistory = useCallback(
    async (dataset: string, format: string, fileName: string, count: number) => {
      const entry: ImportExportHistoryEntry = {
        id: `ie-${Date.now()}`,
        type: 'Export',
        dataset,
        format,
        fileName,
        recordCount: count,
        staffName: user?.name || 'Staff',
        status: 'Completed',
        createdAt: new Date().toISOString(),
      };
      await fetch('/api/store', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ op: 'log-import-export', entry }),
      });
      await refreshStore();
    },
    [authHeaders, user, refreshStore]
  );

  const value: StoreContextValue = {
    loading,
    authReady,
    clerkConfigured,
    firebaseUser,
    user,
    activeCustomerProfile,
    preferences,
    staffTheme,
    setStaffTheme: handleSetStaffTheme,
    updatePreferences,
    deliveryLocation,
    setDeliveryLocation: handleSetDeliveryLocation,
    products,
    categories,
    customers,
    staff,
    orders,
    tracking,
    reviews,
    wishlists,
    returns,
    complaints,
    coupons,
    banners,
    recommendations,
    recentlyViewedIds,
    inventoryLogs,
    notifications,
    homepageSettings,
    staffActivity,
    importExportHistory,
    cart,
    savedForLater,
    appliedCoupon,
    compareIds,
    addToCart,
    updateCartQty,
    removeFromCart,
    saveForLater,
    moveToCart,
    applyCoupon,
    toggleWishlist,
    isWishlisted,
    toggleCompare,
    clearCompare,
    recordRecentlyViewed,
    clearBrowsingHistory,
    login,
    register,
    verifyEmailCode,
    logout,
    connectFirebaseGoogle,
    disconnectFirebaseGoogle,
    syncSeedToFirestore,
    updateCustomerProfile,
    placeOrder,
    cancelCustomerOrder,
    submitReview,
    submitReturnRequest,
    submitComplaint,
    markNotificationRead,
    upsertProduct,
    deleteProduct,
    bulkImportProducts,
    adjustInventory,
    updateOrderStatus,
    updateReturnStatus,
    updateComplaintStatus,
    upsertBanner,
    deleteBanner,
    upsertCategory,
    deleteCategory,
    updateHomepageSettings,
    createStaffAccount,
    toggleStaffActive,
    logExportHistory,
    refreshStore,
    toasts,
    notify,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
