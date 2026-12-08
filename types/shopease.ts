export type UserRole =
  | 'customer'
  | 'Admin'
  | 'Product Manager'
  | 'Order Manager'
  | 'Support Staff'
  | 'Delivery Staff';

export type OrderStage =
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface HomepageSectionItem {
  id:
    | 'best_sellers'
    | 'most_liked'
    | 'recommended'
    | 'recently_viewed'
    | 'new_arrivals'
    | 'deals'
    | 'popular_categories';
  label: string;
  enabled: boolean;
  order: number;
}

export interface CustomerPreferences {
  theme: 'light' | 'dark' | 'system';
  density: 'comfortable' | 'compact';
  fontSize: 'sm' | 'md' | 'lg';
  reducedAnimations: boolean;
  language: 'en-IN' | 'hi-IN';
  currency: 'INR';
  notifications: {
    orders: boolean;
    deals: boolean;
    restocks: boolean;
    support: boolean;
  };
  privacy: {
    saveBrowsingHistory: boolean;
    personalizedRecommendations: boolean;
  };
  cardsPerRow: 3 | 4;
  homepageSections: HomepageSectionItem[];
}

export interface UserProfile {
  uid: string;
  clerkId?: string;
  fullName: string;
  email: string;
  mobile: string;
  photoUrl?: string;
  dateOfBirth?: string;
  role: 'customer';
  emailVerified: boolean;
  addresses: Address[];
  preferences: CustomerPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMember {
  uid: string;
  name: string;
  email: string;
  role: Exclude<UserRole, 'customer'>;
  active: boolean;
  department?: string;
  themePreference: 'light' | 'dark' | 'system';
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  subcategories: string[];
  image: string;
  featured: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  brand: string;
  description: string;
  originalPrice: number;
  sellingPrice: number;
  discountPercent: number;
  stockQuantity: number;
  reservedQuantity: number;
  soldCount: number;
  lowStockLimit: number;
  likeCount: number;
  rating: number;
  reviewCount: number;
  specifications: Record<string, string>;
  warranty: string;
  deliveryEstimate: string;
  images: string[];
  status: 'active' | 'draft' | 'archived';
  featured: boolean;
  dealActive: boolean;
  dealLabel?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: string;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  savedForLater: CartItem[];
  appliedCoupon?: string;
  updatedAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  couponCode?: string;
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: 'Demo Paid' | 'Cash on Delivery' | 'Refunded';
  status: OrderStage;
  trackingNumber: string;
  assignedDeliveryStaff?: string;
  expectedDelivery: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingEvent {
  stage: OrderStage;
  note: string;
  location: string;
  timestamp: string;
  updatedBy?: string;
}

export interface TrackingRecord {
  orderId: string;
  userId: string;
  trackingNumber: string;
  currentStage: OrderStage;
  expectedDelivery: string;
  events: TrackingEvent[];
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Complaint {
  id: string;
  userId: string;
  customerName: string;
  orderId?: string;
  subject: string;
  description: string;
  attachments: string[];
  status: 'Open' | 'In Review' | 'Resolved' | 'Rejected';
  assignedTo?: string;
  staffResponse?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReturnRequest {
  id: string;
  userId: string;
  customerName: string;
  orderId: string;
  productId: string;
  productName: string;
  type: 'Return' | 'Replacement';
  reason: string;
  status: 'Pending' | 'Approved' | 'Pickup Scheduled' | 'Completed' | 'Rejected';
  refundStatus?: string;
  assignedTo?: string;
  staffResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  active: boolean;
  displayOrder: number;
  scheduleEnd?: string;
}

export interface Recommendation {
  id: string;
  productId: string;
  reason: string;
  score: number;
  segment: string;
}

export interface RecentlyViewedRecord {
  userId: string;
  productIds: string[];
  updatedAt: string;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  change: number;
  previousStock: number;
  newStock: number;
  reason: string;
  actorName: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface HomepageSettings {
  id: string;
  storeName: string;
  announcement: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  sections: HomepageSectionItem[];
  updatedAt: string;
}

export interface StaffActivity {
  id: string;
  staffId: string;
  staffName: string;
  action: string;
  targetType: string;
  details: string;
  createdAt: string;
}
