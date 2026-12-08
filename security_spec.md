# ShopEase Security Specification (Phase 0)

## 1. Data Invariants
1. A customer `User` document at `/users/{userId}` can only be read/written by `request.auth.uid == userId` or verified `staff` / `admin`. Customers cannot self-elevate `role` beyond `'customer'`.
2. Only verified `Admin` (bootstrapped owner email with `email_verified == true` or active `staff` doc with `role == 'Admin'`) can create, edit, or deactivate `/staff/{staffId}` records.
3. Public storefront catalog collections (`/products`, `/categories`, `/banners`, `/coupons`, `/recommendations`, `/homepageSettings`, `/reviews`) allow read access to visitors, while catalog mutations require verified staff permissions (`Admin` or `Product Manager`).
4. Private customer collections (`/carts/{userId}`, `/recentlyViewed/{userId}`, `/wishlists/{wishlistId}`, `/orders/{orderId}`, `/tracking/{orderId}`, `/returns/{returnId}`, `/complaints/{complaintId}`, `/notifications/{notificationId}`) isolate PII and allow `get` and `list` only when `resource.data.userId == request.auth.uid` (or matching path `{userId}`) or when the caller is active verified staff.
5. Every `create` validates exact required and allowed keys via `hasAll` + `hasOnly`, validates every string length and numeric range, and checks `isValidId()` on document IDs.
6. Every `update` wraps the entire condition in `isValid[Entity](incoming())`, splits actions with `affectedKeys().hasOnly(...)`, enforces immutable `userId`/`createdAt`, and locks terminal order/return/complaint states unless overridden by staff/admin.

## 2. Dirty Dozen Adversarial Payloads
1. **Privilege Escalation**: Customer attempts `POST /users/{uid}` with `{"role": "Admin"}` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: User creates `/orders/{id}` with extra `"isFreeOverride": true` -> `PERMISSION_DENIED`.
3. **Email Spoof Without Verification**: User with `email_verified: false` attempts admin/staff write -> `PERMISSION_DENIED`.
4. **Cross-User Order Scraping**: User A runs `list` on `/orders` without `where('userId', '==', uidA)` -> `PERMISSION_DENIED`.
5. **Cross-User PII Read**: User A runs `get` on `/users/{uidB}` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Attacker writes `/products/` with 500-char ID or invalid characters `../admin` -> `PERMISSION_DENIED`.
7. **Negative Price / Stock Injection**: Write product with `sellingPrice: -500` or `stockQuantity: -10` -> `PERMISSION_DENIED`.
8. **Unbounded Array Exhaustion**: Write cart/order with 500-item array or 10KB string field -> `PERMISSION_DENIED`.
9. **Review Identity Spoofing**: User A creates `/reviews/{id}` with `userId: uidB` -> `PERMISSION_DENIED`.
10. **Terminal State Tampering**: Customer updates a `Delivered` order back to `Confirmed` -> `PERMISSION_DENIED`.
11. **Non-Staff Catalog Tampering**: Customer attempts to `delete` or `update` `/products/{id}` -> `PERMISSION_DENIED`.
12. **Cart Cross-Owner Write**: User A writes to `/carts/{uidB}` -> `PERMISSION_DENIED`.
