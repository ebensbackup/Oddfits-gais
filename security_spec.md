# ODD. FITS Firestore Security Specification

## 1. Data Invariants
- Every storefront catalog entity (`products`, `collections`, `styleInspo`, `siteSettings`) is publicly readable for shoppers (`get`, `list`) without requiring login.
- Only verified administrators (`request.auth != null && request.auth.token.email_verified == true` and either matching an allowlisted admin email: `ebenezerezekiel247@gmail.com`, `ebensbackup@gmail.com`, `ebensbackup@icloud.com`, `ebenezerezekiel590@gmail.com`, `udaffoe@gmail.com`, or an existing `/admins/{uid}` record) can create, update, or delete any document.
- No unauthenticated or non-admin user can write, modify, or delete any document in any collection.
- `admins` collection is strictly locked against client writes (`allow create, update, delete: if false`).
- All document IDs obey `^[a-zA-Z0-9_-]+$` and `size <= 128`.
- Every string field enforces strict `min`/`max` lengths matching `firebase-blueprint.json`; every list enforces max size and first-element type validation.
- `createdAt` and `ownerId` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
- Shadow/extra fields are rejected on both `create` (`hasAll` + `hasOnly`) and `update` (`diff().affectedKeys().hasOnly(...)`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Product Create**: Anonymous client writes `/products/hack-tee`.
2. **Non-Admin Signed-In Create**: Verified Gmail user `stranger@gmail.com` creates a product.
3. **Spoofed Unverified Admin Email**: Auth token claims `email: "udaffoe@gmail.com"` with `email_verified: false`.
4. **Shadow Field Injection on Create**: Admin creates `/products/x` with extra field `isDiscounted: true`.
5. **Shadow Field Injection on Update**: Admin updates `/products/x` adding `secretNote: "x"`.
6. **Negative Price Poisoning**: Admin creates product with `price: -5000`.
7. **Invalid Category Enum**: Admin creates product with `category: "Illegal"`.
8. **ID Poisoning**: Admin creates `/products/bad$id with spaces and length...`.
9. **Array Flood**: Admin creates product with `sizes` containing 25 elements (`> 10`).
10. **Immutable Field Tampering**: Admin attempts to alter `ownerId` or `createdAt` on product update.
11. **Self-Assigned Admin Escalation**: Non-admin creates `/admins/{uid}` with `{ role: "owner" }`.
12. **Client-Forged Timestamp**: Admin creates `/collections/c1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.

## 3. Red Team Audit Checklist
- Identity Spoofing: Blocked (`ownerId == request.auth.uid` on create, immutable on update, `email_verified == true`).
- Email Spoofing: Blocked (`request.auth.token.email_verified == true` always paired with email check).
- State Shortcutting / Invalid Status: Blocked (enum allowlist `['In Stock', 'Preorder', 'Sold Out', 'Limited Run']`).
- Resource Poisoning: Blocked (`isValidId()` + `.size()` caps on every string and array).
- Value Poisoning on Update: Blocked (`isValid[Entity](incoming())` runs at the top of every `allow update`).
- PII Leakage: Zero customer PII stored in Firestore (orders route straight to WhatsApp).
