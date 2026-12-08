import { NextRequest, NextResponse } from 'next/server';
import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_COMPLAINTS,
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_HOMEPAGE_SETTINGS,
  SEED_INVENTORY_LOGS,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_RECENTLY_VIEWED,
  SEED_RECOMMENDATIONS,
  SEED_RETURNS,
  SEED_REVIEWS,
  SEED_STAFF,
  SEED_STAFF_ACTIVITY,
  SEED_TRACKING,
  SEED_WISHLISTS,
} from '@/lib/seed-data';
import type {
  Banner,
  Category,
  Complaint,
  Coupon,
  HomepageSettings,
  InventoryLog,
  NotificationItem,
  Order,
  Product,
  RecentlyViewedRecord,
  Recommendation,
  ReturnRequest,
  Review,
  StaffActivity,
  StaffMember,
  TrackingRecord,
  UserProfile,
  WishlistItem,
} from '@/types/shopease';
import {
  isSafeMediaUrl,
  verifySameOriginOrClientHeader,
  verifySessionToken,
} from '@/lib/auth-server';

interface ServerStoreState {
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
  recentlyViewed: RecentlyViewedRecord[];
  inventoryLogs: InventoryLog[];
  notifications: NotificationItem[];
  homepageSettings: HomepageSettings;
  staffActivity: StaffActivity[];
  importExportHistory: Array<{
    id: string;
    type: 'Import' | 'Export';
    dataset: string;
    format: string;
    fileName: string;
    recordCount: number;
    staffName: string;
    status: string;
    createdAt: string;
  }>;
}

const globalForStore = globalThis as unknown as { __shopeaseServerStore?: ServerStoreState };

function getServerStore(): ServerStoreState {
  if (!globalForStore.__shopeaseServerStore) {
    globalForStore.__shopeaseServerStore = {
      products: structuredClone(SEED_PRODUCTS),
      categories: structuredClone(SEED_CATEGORIES),
      customers: structuredClone(SEED_CUSTOMERS),
      staff: structuredClone(SEED_STAFF),
      orders: structuredClone(SEED_ORDERS),
      tracking: structuredClone(SEED_TRACKING),
      reviews: structuredClone(SEED_REVIEWS),
      wishlists: structuredClone(SEED_WISHLISTS),
      returns: structuredClone(SEED_RETURNS),
      complaints: structuredClone(SEED_COMPLAINTS),
      coupons: structuredClone(SEED_COUPONS),
      banners: structuredClone(SEED_BANNERS),
      recommendations: structuredClone(SEED_RECOMMENDATIONS),
      recentlyViewed: structuredClone(SEED_RECENTLY_VIEWED),
      inventoryLogs: structuredClone(SEED_INVENTORY_LOGS),
      notifications: structuredClone(SEED_NOTIFICATIONS),
      homepageSettings: structuredClone(SEED_HOMEPAGE_SETTINGS),
      staffActivity: structuredClone(SEED_STAFF_ACTIVITY),
      importExportHistory: [
        {
          id: 'ie-1',
          type: 'Import',
          dataset: 'Products',
          format: 'JSON',
          fileName: 'initial_catalog_32.json',
          recordCount: SEED_PRODUCTS.length,
          staffName: 'ShopEase Product Manager',
          status: 'Completed',
          createdAt: '2026-12-08T08:00:00Z',
        },
      ],
    };
  }
  return globalForStore.__shopeaseServerStore;
}

function getCaller(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const u = verifySessionToken(authHeader.slice(7).trim());
    if (u) return u;
  }
  const cookie = req.cookies.get('shopease_session')?.value;
  return cookie ? verifySessionToken(cookie) : null;
}

export async function GET(req: NextRequest) {
  const store = getServerStore();
  const caller = getCaller(req);

  const publicPayload = {
    products: store.products,
    categories: store.categories,
    reviews: store.reviews,
    wishlists: store.wishlists,
    coupons: store.coupons,
    banners: store.banners,
    recommendations: store.recommendations,
    recentlyViewed: store.recentlyViewed,
    homepageSettings: store.homepageSettings,
  };

  if (caller?.userType === 'staff') {
    return NextResponse.json({
      authScope: 'staff',
      ...publicPayload,
      customers: store.customers,
      staff: store.staff,
      orders: store.orders,
      tracking: store.tracking,
      returns: store.returns,
      complaints: store.complaints,
      inventoryLogs: store.inventoryLogs,
      notifications: store.notifications,
      staffActivity: store.staffActivity,
      importExportHistory: store.importExportHistory,
    });
  }

  if (caller?.userType === 'customer') {
    return NextResponse.json({
      authScope: 'customer',
      ...publicPayload,
      customers: store.customers.filter((c) => c.uid === caller.uid),
      staff: [],
      orders: store.orders.filter((o) => o.userId === caller.uid),
      tracking: store.tracking.filter((t) => t.userId === caller.uid),
      returns: store.returns.filter((r) => r.userId === caller.uid),
      complaints: store.complaints.filter((c) => c.userId === caller.uid),
      inventoryLogs: [],
      notifications: store.notifications.filter(
        (n) => n.userId === caller.uid || n.userId === 'all'
      ),
      staffActivity: [],
      importExportHistory: [],
    });
  }

  return NextResponse.json({
    authScope: 'public',
    ...publicPayload,
    customers: [],
    staff: [],
    orders: store.orders.filter((o) => o.userId === 'guest-default'),
    tracking: store.tracking.filter((t) => t.userId === 'guest-default'),
    returns: store.returns.filter((r) => r.userId === 'guest-default'),
    complaints: store.complaints.filter((c) => c.userId === 'guest-default'),
    inventoryLogs: [],
    notifications: [],
    staffActivity: [],
    importExportHistory: [],
  });
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOriginOrClientHeader(req)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }
    const body = await req.json();
    const caller = getCaller(req);
    const store = getServerStore();
    const op = typeof body?.op === 'string' ? body.op : '';

    // Staff-protected catalog/operations mutations
    const staffOps = new Set([
      'upsert-product',
      'delete-product',
      'bulk-import-products',
      'adjust-stock',
      'update-order',
      'update-tracking',
      'update-return',
      'update-complaint',
      'upsert-banner',
      'delete-banner',
      'upsert-category',
      'delete-category',
      'update-homepage-settings',
      'upsert-staff',
      'log-import-export',
      'upsert-coupon',
    ]);

    if (staffOps.has(op)) {
      if (!caller || caller.userType !== 'staff') {
        return NextResponse.json({ error: 'Staff authorization required.' }, { status: 403 });
      }
    }

    if (op === 'upsert-product') {
      const prod = body.product as Product;
      if (!prod?.id || !prod?.name) {
        return NextResponse.json({ error: 'Invalid product payload.' }, { status: 400 });
      }
      const safeImages = Array.isArray(prod.images)
        ? prod.images.filter((img) => isSafeMediaUrl(img))
        : [];
      const sanitizedProd: Product = {
        ...prod,
        images: safeImages.length > 0 ? safeImages : ['/catalog/electronics.svg'],
      };
      const idx = store.products.findIndex((p) => p.id === sanitizedProd.id);
      if (idx >= 0) {
        store.products[idx] = sanitizedProd;
      } else {
        store.products.unshift(sanitizedProd);
      }
      store.staffActivity.unshift({
        id: `act-${Date.now()}`,
        staffId: caller!.uid,
        staffName: caller!.name,
        action: idx >= 0 ? `Updated product ${prod.name}` : `Added product ${prod.name}`,
        targetType: 'Product',
        details: `SKU ${prod.id} · ₹${prod.sellingPrice}`,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({ ok: true, product: prod });
    }

    if (op === 'delete-product') {
      const id = String(body.productId || '');
      store.products = store.products.filter((p) => p.id !== id);
      store.staffActivity.unshift({
        id: `act-${Date.now()}`,
        staffId: caller!.uid,
        staffName: caller!.name,
        action: `Deleted product ${id}`,
        targetType: 'Product',
        details: `Removed product ${id} from catalog.`,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({ ok: true });
    }

    if (op === 'bulk-import-products') {
      const incoming = Array.isArray(body.products) ? (body.products as Product[]) : [];
      for (const prod of incoming) {
        if (!prod?.id || !prod?.name) continue;
        const safeImages = Array.isArray(prod.images)
          ? prod.images.filter((img) => isSafeMediaUrl(img))
          : [];
        const sanitizedProd: Product = {
          ...prod,
          images: safeImages.length > 0 ? safeImages : ['/catalog/electronics.svg'],
        };
        const idx = store.products.findIndex((p) => p.id === sanitizedProd.id);
        if (idx >= 0) store.products[idx] = sanitizedProd;
        else store.products.unshift(sanitizedProd);
      }
      return NextResponse.json({ ok: true, count: incoming.length });
    }

    if (op === 'adjust-stock') {
      const { productId, newStock, lowStockLimit, reason } = body;
      const prod = store.products.find((p) => p.id === productId);
      if (!prod) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
      const prev = prod.stockQuantity;
      const nextVal = Math.max(0, Number(newStock));
      prod.stockQuantity = nextVal;
      if (typeof lowStockLimit === 'number') prod.lowStockLimit = Math.max(0, lowStockLimit);
      prod.updatedAt = new Date().toISOString();
      const log: InventoryLog = {
        id: `inv-${Date.now()}`,
        productId: prod.id,
        productName: prod.name,
        change: nextVal - prev,
        previousStock: prev,
        newStock: nextVal,
        reason: String(reason || 'Manual stock adjustment'),
        actorName: caller!.name,
        createdAt: new Date().toISOString(),
      };
      store.inventoryLogs.unshift(log);
      return NextResponse.json({ ok: true, product: prod, log });
    }

    if (op === 'place-order') {
      const order = body.order as Order;
      const tracking = body.tracking as TrackingRecord;
      if (!order?.id || !Array.isArray(order.items) || order.items.length === 0) {
        return NextResponse.json({ error: 'Invalid order.' }, { status: 400 });
      }
      const verifiedItems: Order['items'] = [];
      for (const item of order.items) {
        const qty = Number(item.quantity);
        if (!Number.isInteger(qty) || qty <= 0 || qty > 100) {
          return NextResponse.json({ error: 'Invalid item quantity.' }, { status: 400 });
        }
        const prod = store.products.find((p) => p.id === item.productId);
        if (!prod || prod.stockQuantity < qty) {
          return NextResponse.json(
            { error: `Insufficient stock for ${item.name || item.productId}.` },
            { status: 400 }
          );
        }
        verifiedItems.push({
          productId: prod.id,
          name: prod.name,
          brand: prod.brand,
          image: prod.images[0] || '/catalog/electronics.svg',
          price: prod.sellingPrice,
          quantity: qty,
        });
      }

      const subtotal = verifiedItems.reduce((s, it) => s + it.price * it.quantity, 0);
      const couponCode = typeof order.couponCode === 'string' ? order.couponCode.trim().toUpperCase() : '';
      const couponObj = store.coupons.find((c) => c.code === couponCode && c.active);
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
        subtotal >= store.homepageSettings.freeDeliveryThreshold
          ? 0
          : store.homepageSettings.deliveryFee;
      const total = Math.max(0, subtotal - discount + deliveryCharge);
      const ownerId = caller ? caller.uid : 'guest-default';
      const now = new Date().toISOString();

      const sanitizedOrder: Order = {
        ...order,
        userId: ownerId,
        customerName: caller?.name || String(order.customerName || 'Customer'),
        customerEmail: caller?.email || String(order.customerEmail || 'guest@shopease.demo'),
        items: verifiedItems,
        subtotal,
        discount,
        deliveryCharge,
        total,
        couponCode: couponObj?.code || '',
        status: 'Confirmed',
        paymentStatus: order.paymentMethod?.includes('Cash') ? 'Cash on Delivery' : 'Demo Paid',
        createdAt: now,
        updatedAt: now,
      };

      for (const item of verifiedItems) {
        const prod = store.products.find((p) => p.id === item.productId);
        if (prod) {
          const prev = prod.stockQuantity;
          prod.stockQuantity -= item.quantity;
          prod.soldCount += item.quantity;
          store.inventoryLogs.unshift({
            id: `inv-${Date.now()}-${prod.id}`,
            productId: prod.id,
            productName: prod.name,
            change: -item.quantity,
            previousStock: prev,
            newStock: prod.stockQuantity,
            reason: `Order ${sanitizedOrder.id} checkout`,
            actorName: sanitizedOrder.customerName,
            createdAt: now,
          });
        }
      }
      store.orders.unshift(sanitizedOrder);
      if (tracking) {
        store.tracking.unshift({
          ...tracking,
          orderId: sanitizedOrder.id,
          userId: ownerId,
          currentStage: 'Confirmed',
          updatedAt: now,
        });
      }
      return NextResponse.json({ ok: true, order: sanitizedOrder });
    }

    if (op === 'update-order') {
      const updated = body.order as Order;
      const idx = store.orders.findIndex((o) => o.id === updated.id);
      if (idx >= 0) store.orders[idx] = updated;
      return NextResponse.json({ ok: true });
    }

    if (op === 'cancel-order') {
      const orderId = String(body.orderId || '');
      const order = store.orders.find((o) => o.id === orderId);
      if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      const canCancel = caller
        ? order.userId === caller.uid || caller.userType === 'staff'
        : order.userId === 'guest-default';
      if (!canCancel) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (!['Confirmed', 'Processing'].includes(order.status)) {
        return NextResponse.json({ error: 'Order cannot be cancelled after shipping.' }, { status: 400 });
      }
      order.status = 'Cancelled';
      order.paymentStatus = 'Refunded';
      order.updatedAt = new Date().toISOString();
      for (const item of order.items) {
        const prod = store.products.find((p) => p.id === item.productId);
        if (prod) {
          prod.stockQuantity += item.quantity;
          prod.soldCount = Math.max(0, prod.soldCount - item.quantity);
        }
      }
      const trk = store.tracking.find((t) => t.orderId === orderId);
      if (trk) {
        trk.currentStage = 'Cancelled';
        trk.updatedAt = order.updatedAt;
        trk.events.push({
          stage: 'Cancelled',
          note: 'Order cancelled and simulated refund initiated.',
          location: 'Fulfillment Hub',
          timestamp: order.updatedAt,
          updatedBy: caller?.name || 'Customer',
        });
      }
      return NextResponse.json({ ok: true });
    }

    if (op === 'update-tracking') {
      const rec = body.tracking as TrackingRecord;
      const idx = store.tracking.findIndex((t) => t.orderId === rec.orderId);
      if (idx >= 0) store.tracking[idx] = rec;
      else store.tracking.unshift(rec);
      const ord = store.orders.find((o) => o.id === rec.orderId);
      if (ord) {
        ord.status = rec.currentStage;
        ord.trackingNumber = rec.trackingNumber;
        ord.expectedDelivery = rec.expectedDelivery;
        ord.updatedAt = rec.updatedAt;
      }
      return NextResponse.json({ ok: true });
    }

    if (op === 'create-return') {
      const ret = body.returnRequest as ReturnRequest;
      if (!ret?.id || !ret?.orderId || !ret?.reason?.trim()) {
        return NextResponse.json({ error: 'Invalid return request.' }, { status: 400 });
      }
      const ownerId = caller ? caller.uid : 'guest-default';
      store.returns.unshift({
        ...ret,
        userId: ownerId,
        customerName: caller?.name || ret.customerName || 'Customer',
        status: 'Pending',
        staffResponse: '',
      });
      return NextResponse.json({ ok: true });
    }

    if (op === 'update-return') {
      const ret = body.returnRequest as ReturnRequest;
      const idx = store.returns.findIndex((r) => r.id === ret.id);
      if (idx >= 0) store.returns[idx] = ret;
      return NextResponse.json({ ok: true });
    }

    if (op === 'create-complaint') {
      const cmp = body.complaint as Complaint;
      if (!cmp?.id || !cmp?.subject?.trim() || !cmp?.description?.trim()) {
        return NextResponse.json({ error: 'Invalid complaint ticket.' }, { status: 400 });
      }
      const ownerId = caller ? caller.uid : 'guest-default';
      const safeAttachments = Array.isArray(cmp.attachments)
        ? cmp.attachments.filter((url) => isSafeMediaUrl(url))
        : [];
      store.complaints.unshift({
        ...cmp,
        userId: ownerId,
        customerName: caller?.name || cmp.customerName || 'Customer',
        attachments: safeAttachments,
        status: 'Open',
        staffResponse: '',
        internalNotes: '',
      });
      return NextResponse.json({ ok: true });
    }

    if (op === 'update-complaint') {
      const cmp = body.complaint as Complaint;
      const idx = store.complaints.findIndex((c) => c.id === cmp.id);
      if (idx >= 0) store.complaints[idx] = cmp;
      return NextResponse.json({ ok: true });
    }

    if (op === 'create-review') {
      const rev = body.review as Review;
      if (!rev?.productId || !rev?.title?.trim() || !rev?.comment?.trim()) {
        return NextResponse.json({ error: 'Invalid review.' }, { status: 400 });
      }
      const clampedRating = Math.min(5, Math.max(1, Math.round(Number(rev.rating) || 5)));
      const ownerId = caller ? caller.uid : 'guest-default';
      store.reviews.unshift({
        ...rev,
        userId: ownerId,
        userName: caller?.name || rev.userName || 'Verified Shopper',
        rating: clampedRating,
      });
      const prod = store.products.find((p) => p.id === rev.productId);
      if (prod) {
        const prodReviews = store.reviews.filter((r) => r.productId === prod.id);
        prod.reviewCount = prodReviews.length;
        prod.rating = Number(
          (prodReviews.reduce((s, r) => s + r.rating, 0) / prodReviews.length).toFixed(1)
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (op === 'toggle-like') {
      const productId = typeof body.productId === 'string' ? body.productId : '';
      const delta = Number(body.delta) > 0 ? 1 : -1;
      const prod = store.products.find((p) => p.id === productId);
      if (prod) {
        prod.likeCount = Math.max(0, prod.likeCount + delta);
      }
      return NextResponse.json({ ok: true });
    }

    if (op === 'upsert-banner') {
      const banner = body.banner as Banner;
      if (!banner?.id || !banner?.title) {
        return NextResponse.json({ error: 'Invalid banner payload.' }, { status: 400 });
      }
      const safeBanner: Banner = {
        ...banner,
        image: isSafeMediaUrl(banner.image)
          ? banner.image
          : '/images/hero_flagship_tech_1796734879970.jpg',
      };
      const idx = store.banners.findIndex((b) => b.id === safeBanner.id);
      if (idx >= 0) store.banners[idx] = safeBanner;
      else store.banners.push(safeBanner);
      store.banners.sort((a, b) => a.displayOrder - b.displayOrder);
      return NextResponse.json({ ok: true });
    }

    if (op === 'delete-banner') {
      store.banners = store.banners.filter((b) => b.id !== body.bannerId);
      return NextResponse.json({ ok: true });
    }

    if (op === 'upsert-category') {
      const cat = body.category as Category;
      if (!cat?.id || !cat?.name) {
        return NextResponse.json({ error: 'Invalid category payload.' }, { status: 400 });
      }
      const safeCat: Category = {
        ...cat,
        image: isSafeMediaUrl(cat.image) ? cat.image : '/catalog/electronics.svg',
      };
      const idx = store.categories.findIndex((c) => c.id === safeCat.id);
      if (idx >= 0) store.categories[idx] = safeCat;
      else store.categories.push(safeCat);
      store.categories.sort((a, b) => a.displayOrder - b.displayOrder);
      return NextResponse.json({ ok: true });
    }

    if (op === 'delete-category') {
      store.categories = store.categories.filter((c) => c.id !== body.categoryId);
      return NextResponse.json({ ok: true });
    }

    if (op === 'update-homepage-settings') {
      store.homepageSettings = body.settings as HomepageSettings;
      return NextResponse.json({ ok: true });
    }

    if (op === 'upsert-staff') {
      const member = body.staff as StaffMember;
      const idx = store.staff.findIndex((s) => s.uid === member.uid);
      if (idx >= 0) store.staff[idx] = member;
      else store.staff.push(member);
      return NextResponse.json({ ok: true });
    }

    if (op === 'upsert-coupon') {
      const coupon = body.coupon as Coupon;
      const idx = store.coupons.findIndex((c) => c.code === coupon.code);
      if (idx >= 0) store.coupons[idx] = coupon;
      else store.coupons.push(coupon);
      return NextResponse.json({ ok: true });
    }

    if (op === 'log-import-export') {
      store.importExportHistory.unshift(body.entry);
      return NextResponse.json({ ok: true });
    }

    if (op === 'upsert-customer') {
      const cust = body.customer as UserProfile;
      if (!caller || (caller.userType !== 'staff' && caller.uid !== cust?.uid)) {
        return NextResponse.json({ error: 'Unauthorized customer profile update.' }, { status: 403 });
      }
      const safeCust: UserProfile = {
        ...cust,
        photoUrl: cust.photoUrl && isSafeMediaUrl(cust.photoUrl) ? cust.photoUrl : '',
      };
      const idx = store.customers.findIndex((c) => c.uid === safeCust.uid);
      if (idx >= 0) store.customers[idx] = safeCust;
      else store.customers.push(safeCust);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Unknown store operation.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Store operation error.' },
      { status: 500 }
    );
  }
}
