import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import {
  createCustomerAccount,
  getAuthRegistry,
  hashPassword,
  isClerkConfigured,
  isSafeMediaUrl,
  signSessionToken,
  verifyPassword,
  verifySameOriginOrClientHeader,
  verifySessionToken,
  type AuthSessionUser,
} from '@/lib/auth-server';

const SESSION_COOKIE = 'shopease_session';

function extractUser(req: NextRequest): AuthSessionUser | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const user = verifySessionToken(token);
    if (user) return user;
  }
  const cookieToken = req.cookies.get(SESSION_COOKIE)?.value;
  if (cookieToken) {
    return verifySessionToken(cookieToken);
  }
  return null;
}

function attachSessionCookie(res: NextResponse, token: string) {
  res.headers.append(
    'Set-Cookie',
    `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=604800`
  );
}

function clearSessionCookie(res: NextResponse) {
  res.headers.append(
    'Set-Cookie',
    `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
  );
}

export async function GET(req: NextRequest) {
  const user = extractUser(req);
  return NextResponse.json({
    clerkConfigured: isClerkConfigured(),
    firebaseConfigured: true,
    user,
  });
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOriginOrClientHeader(req)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }
    const body = await req.json();
    const action = typeof body?.action === 'string' ? body.action : '';
    const { accounts, customers, staff } = getAuthRegistry();

    if (action === 'login') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const expectedPortal = body.portal === 'staff' ? 'staff' : 'customer';

      if (!email || !password) {
        return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
      }
      const account = accounts.get(email);
      if (!account || !verifyPassword(password, account.passwordHash)) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
      }
      if (!account.active) {
        return NextResponse.json({ error: 'This account has been deactivated by an administrator.' }, { status: 403 });
      }
      if (expectedPortal === 'staff' && account.userType !== 'staff') {
        return NextResponse.json(
          { error: 'This account is a Customer account. Please sign in through the Customer portal.' },
          { status: 403 }
        );
      }
      if (expectedPortal === 'customer' && account.userType === 'staff') {
        return NextResponse.json(
          { error: 'Staff accounts must sign in via the Staff Login portal.' },
          { status: 403 }
        );
      }

      const sessionUser: AuthSessionUser = {
        uid: account.uid,
        email: account.email,
        name: account.name,
        role: account.role,
        userType: account.userType,
        emailVerified: account.emailVerified,
        mobile: account.mobile,
        photoUrl: account.photoUrl,
        dateOfBirth: account.dateOfBirth,
      };
      const token = signSessionToken(sessionUser);
      const res = NextResponse.json({ user: sessionUser, token });
      attachSessionCookie(res, token);
      return res;
    }

    if (action === 'register') {
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';
      const rawPhotoUrl = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
      const photoUrl = rawPhotoUrl && isSafeMediaUrl(rawPhotoUrl) ? rawPhotoUrl : '';
      const dateOfBirth = typeof body.dateOfBirth === 'string' ? body.dateOfBirth.trim() : '';

      if (fullName.length < 2) {
        return NextResponse.json({ error: 'Full name must be at least 2 characters.' }, { status: 400 });
      }
      if (!email.includes('@')) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      }
      if (mobile.length < 8) {
        return NextResponse.json({ error: 'Please enter a valid mobile number.' }, { status: 400 });
      }
      if (password.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
      }
      if (password !== confirmPassword) {
        return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
      }

      const created = createCustomerAccount({
        fullName,
        email,
        mobile,
        password,
        photoUrl,
        dateOfBirth,
      });
      const token = signSessionToken(created.user);
      const res = NextResponse.json({
        user: created.user,
        profile: created.profile,
        token,
        verificationCodePreview: created.verificationCode,
      });
      attachSessionCookie(res, token);
      return res;
    }

    if (action === 'verify-email') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const code = typeof body.code === 'string' ? body.code.trim() : '';
      const account = accounts.get(email);
      if (!account) {
        return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
      }
      if (account.verificationCode && account.verificationCode !== code) {
        return NextResponse.json({ error: 'Invalid verification code.' }, { status: 400 });
      }
      account.emailVerified = true;
      account.verificationCode = undefined;
      const profile = customers.get(account.uid);
      if (profile) profile.emailVerified = true;

      const sessionUser: AuthSessionUser = {
        uid: account.uid,
        email: account.email,
        name: account.name,
        role: account.role,
        userType: account.userType,
        emailVerified: true,
        mobile: account.mobile,
        photoUrl: account.photoUrl,
        dateOfBirth: account.dateOfBirth,
      };
      const token = signSessionToken(sessionUser);
      const res = NextResponse.json({ verified: true, user: sessionUser, token });
      attachSessionCookie(res, token);
      return res;
    }

    if (action === 'forgot-password') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const account = accounts.get(email);
      if (!account) {
        return NextResponse.json({
          sent: true,
          message: 'If an account matches that email, a reset code has been generated.',
        });
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      account.resetCode = code;
      return NextResponse.json({
        sent: true,
        resetCodePreview: code,
        message: 'Verification reset code generated for preview verification.',
      });
    }

    if (action === 'reset-password') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const code = typeof body.code === 'string' ? body.code.trim() : '';
      const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
      const account = accounts.get(email);
      if (!account || !account.resetCode || account.resetCode !== code) {
        return NextResponse.json({ error: 'Invalid or expired reset code.' }, { status: 400 });
      }
      if (newPassword.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
      }
      account.passwordHash = hashPassword(newPassword);
      account.resetCode = undefined;
      return NextResponse.json({ reset: true });
    }

    if (action === 'update-profile') {
      const current = extractUser(req);
      if (!current) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const account = accounts.get(current.email.toLowerCase());
      if (!account) {
        return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
      }
      if (typeof body.name === 'string' && body.name.trim().length >= 2) {
        account.name = body.name.trim();
      }
      if (typeof body.mobile === 'string') {
        account.mobile = body.mobile.trim();
      }
      if (typeof body.photoUrl === 'string') {
        const trimmed = body.photoUrl.trim();
        account.photoUrl = trimmed === '' ? '' : isSafeMediaUrl(trimmed) ? trimmed : account.photoUrl;
      }
      if (typeof body.dateOfBirth === 'string') {
        account.dateOfBirth = body.dateOfBirth.trim();
      }
      const sessionUser: AuthSessionUser = {
        uid: account.uid,
        email: account.email,
        name: account.name,
        role: account.role,
        userType: account.userType,
        emailVerified: account.emailVerified,
        mobile: account.mobile,
        photoUrl: account.photoUrl,
        dateOfBirth: account.dateOfBirth,
      };
      const token = signSessionToken(sessionUser);
      const res = NextResponse.json({ user: sessionUser, token });
      attachSessionCookie(res, token);
      return res;
    }

    if (action === 'create-staff') {
      const current = extractUser(req);
      if (!current || current.role !== 'Admin') {
        return NextResponse.json({ error: 'Only Admin users can create staff accounts.' }, { status: 403 });
      }
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : 'Staff@12345';
      const role = body.role;
      const department = typeof body.department === 'string' ? body.department.trim() : 'Operations';

      const allowedRoles = ['Admin', 'Product Manager', 'Order Manager', 'Support Staff', 'Delivery Staff'];
      if (!name || !email.includes('@') || !allowedRoles.includes(role)) {
        return NextResponse.json({ error: 'Invalid staff details.' }, { status: 400 });
      }
      if (accounts.has(email)) {
        return NextResponse.json({ error: 'A user with this email already exists.' }, { status: 409 });
      }
      const uid = `staff-${crypto.randomBytes(5).toString('hex')}`;
      const now = new Date().toISOString();
      accounts.set(email, {
        uid,
        email,
        name,
        role,
        userType: 'staff',
        passwordHash: hashPassword(password),
        emailVerified: true,
        active: true,
      });
      const member = {
        uid,
        name,
        email,
        role,
        active: true,
        department,
        themePreference: 'light' as const,
        createdAt: now,
        updatedAt: now,
      };
      staff.set(uid, member);
      return NextResponse.json({ staff: member });
    }

    if (action === 'toggle-staff-status') {
      const current = extractUser(req);
      if (!current || current.role !== 'Admin') {
        return NextResponse.json({ error: 'Only Admin users can modify staff status.' }, { status: 403 });
      }
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const account = accounts.get(email);
      if (account) {
        account.active = Boolean(body.active);
      }
      return NextResponse.json({ ok: true });
    }

    if (action === 'clerk-bootstrap-staff') {
      const current = extractUser(req);
      if (!current || current.role !== 'Admin') {
        return NextResponse.json(
          { error: 'Admin sign-in is required to provision Clerk staff accounts.' },
          { status: 403 }
        );
      }
      if (!isClerkConfigured()) {
        return NextResponse.json(
          {
            configured: false,
            error: 'CLERK_SECRET_KEY and NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY are not configured in environment secrets.',
          },
          { status: 400 }
        );
      }
      const clerkSecret = process.env.CLERK_SECRET_KEY!;
      const demoPassword = process.env.STAFF_DEMO_PASSWORD || 'Staff@12345';
      const checkRes = await fetch(
        'https://api.clerk.com/v1/users?email_address=staff@shopease.demo',
        { headers: { Authorization: `Bearer ${clerkSecret}` } }
      );
      const existing = await checkRes.json();
      if (Array.isArray(existing) && existing.length > 0) {
        return NextResponse.json({
          configured: true,
          alreadyExists: true,
          clerkUserId: existing[0].id,
        });
      }
      const createRes = await fetch('https://api.clerk.com/v1/users', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${clerkSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          first_name: 'ShopEase',
          last_name: 'Product Manager',
          email_address: ['staff@shopease.demo'],
          password: demoPassword,
          public_metadata: { role: 'Admin', userType: 'staff' },
          skip_password_checks: false,
        }),
      });
      const created = await createRes.json();
      if (!createRes.ok) {
        return NextResponse.json({ configured: true, error: created?.errors?.[0]?.message || 'Clerk user creation failed.' }, { status: 400 });
      }
      return NextResponse.json({ configured: true, created: true, clerkUserId: created.id });
    }

    if (action === 'logout') {
      const res = NextResponse.json({ ok: true });
      clearSessionCookie(res);
      return res;
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Authentication error.' },
      { status: 500 }
    );
  }
}
