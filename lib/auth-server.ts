import crypto from 'node:crypto';
import { SEED_CUSTOMERS, SEED_STAFF, DEFAULT_CUSTOMER_PREFERENCES } from './seed-data';
import type { UserProfile, StaffMember, UserRole } from '@/types/shopease';

export interface AuthSessionUser {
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

interface StoredAccount {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  userType: 'customer' | 'staff';
  passwordHash: string;
  emailVerified: boolean;
  verificationCode?: string;
  resetCode?: string;
  mobile?: string;
  photoUrl?: string;
  dateOfBirth?: string;
  active: boolean;
}

// In-memory runtime signing secret fallback (never hardcoded)
const FALLBACK_SIGNING_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env.SESSION_SIGNING_SECRET || FALLBACK_SIGNING_SECRET;
}

export function hashPassword(password: string, salt?: string): string {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, s, 64).toString('hex');
  return `${s}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(payload: AuthSessionUser): string {
  const data = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): AuthSessionUser | null {
  try {
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;
    const expected = crypto
      .createHmac('sha256', getSigningSecret())
      .update(data)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return {
      uid: parsed.uid,
      email: parsed.email,
      name: parsed.name,
      role: parsed.role,
      userType: parsed.userType,
      emailVerified: Boolean(parsed.emailVerified),
      mobile: parsed.mobile,
      photoUrl: parsed.photoUrl,
      dateOfBirth: parsed.dateOfBirth,
    };
  } catch {
    return null;
  }
}

// Global server-side account store surviving Next.js hot module reloads
const globalForAuth = globalThis as unknown as {
  __shopeaseAccounts?: Map<string, StoredAccount>;
  __shopeaseCustomers?: Map<string, UserProfile>;
  __shopeaseStaff?: Map<string, StaffMember>;
};

function initAccounts() {
  if (!globalForAuth.__shopeaseAccounts) {
    const map = new Map<string, StoredAccount>();
    const custMap = new Map<string, UserProfile>();
    const staffMap = new Map<string, StaffMember>();

    const staffDemoPwd = process.env.STAFF_DEMO_PASSWORD || 'Staff@12345';
    const custDemoPwd = 'Customer@123';

    for (const st of SEED_STAFF) {
      staffMap.set(st.uid, st);
      map.set(st.email.toLowerCase(), {
        uid: st.uid,
        email: st.email.toLowerCase(),
        name: st.name,
        role: st.role,
        userType: 'staff',
        passwordHash: hashPassword(staffDemoPwd),
        emailVerified: true,
        active: st.active,
      });
    }

    for (const c of SEED_CUSTOMERS) {
      custMap.set(c.uid, c);
      map.set(c.email.toLowerCase(), {
        uid: c.uid,
        email: c.email.toLowerCase(),
        name: c.fullName,
        role: 'customer',
        userType: 'customer',
        passwordHash: hashPassword(custDemoPwd),
        emailVerified: c.emailVerified,
        mobile: c.mobile,
        photoUrl: c.photoUrl,
        dateOfBirth: c.dateOfBirth,
        active: true,
      });
    }

    globalForAuth.__shopeaseAccounts = map;
    globalForAuth.__shopeaseCustomers = custMap;
    globalForAuth.__shopeaseStaff = staffMap;
  }
  return {
    accounts: globalForAuth.__shopeaseAccounts!,
    customers: globalForAuth.__shopeaseCustomers!,
    staff: globalForAuth.__shopeaseStaff!,
  };
}

export function getAuthRegistry() {
  return initAccounts();
}

export function createCustomerAccount(input: {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  photoUrl?: string;
  dateOfBirth?: string;
}): { user: AuthSessionUser; profile: UserProfile; verificationCode: string } {
  const { accounts, customers } = initAccounts();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (accounts.has(normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }
  const uid = `cust-${crypto.randomBytes(6).toString('hex')}`;
  const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
  const now = new Date().toISOString();

  const account: StoredAccount = {
    uid,
    email: normalizedEmail,
    name: input.fullName.trim(),
    role: 'customer',
    userType: 'customer',
    passwordHash: hashPassword(input.password),
    emailVerified: false,
    verificationCode,
    mobile: input.mobile.trim(),
    photoUrl: input.photoUrl?.trim() || '',
    dateOfBirth: input.dateOfBirth?.trim() || '',
    active: true,
  };
  accounts.set(normalizedEmail, account);

  const profile: UserProfile = {
    uid,
    fullName: account.name,
    email: account.email,
    mobile: account.mobile || '',
    photoUrl: account.photoUrl,
    dateOfBirth: account.dateOfBirth,
    role: 'customer',
    emailVerified: false,
    addresses: [],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: now,
    updatedAt: now,
  };
  customers.set(uid, profile);

  return {
    user: {
      uid: account.uid,
      email: account.email,
      name: account.name,
      role: 'customer',
      userType: 'customer',
      emailVerified: false,
      mobile: account.mobile,
      photoUrl: account.photoUrl,
      dateOfBirth: account.dateOfBirth,
    },
    profile,
    verificationCode,
  };
}

export function isClerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY &&
      !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes('REPLACE')
  );
}

export function verifySameOriginOrClientHeader(req: {
  headers: { get(name: string): string | null };
}): boolean {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) return true;
  if (req.headers.get('x-requested-with') === 'ShopEase-Client') return true;
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function isSafeMediaUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

