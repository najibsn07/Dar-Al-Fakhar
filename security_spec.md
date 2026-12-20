# Security Specification — Dar Al-Fakhar Storefront & Direct Bank Transfer

## 1. Data Invariants
1. **Product catalog integrity**: Public storefront visitors may only read or list `/products/{productId}` documents where `isPublished == true`. Only an authenticated, email-verified administrator (`isAdmin()`) may create, update, delete, or read unpublished `/products/{productId}` drafts.
2. **Bank details integrity**: Only an authenticated, email-verified administrator may create, update, or delete `/settings/bankConfig`. Customers may only read (`get`) `/settings/bankConfig` to view transfer instructions during checkout; collection listing on `/settings` is denied.
3. **No self-confirmed bank payments**: A newly created `/orders/{orderId}` document from checkout can only enter `Awaiting Payment` or `Awaiting Bank Transfer Verification`. Creating an order with `Payment Confirmed`, `Order Processing`, `Shipped`, or `Completed` is denied.
4. **Private customer orders & receipts**: Public `get`, `list`, `update`, and `delete` on `/orders/{orderId}` and `/orders/{orderId}/auditLogs/{logId}` are denied. Only an authorized administrator (`isAdmin()`) may read customer PII, inspect uploaded receipts, confirm/reject payments, transition order statuses, or delete an order along with its audit trail.
5. **Audit log & HTTPS payment links**: Entries in `/orders/{orderId}/auditLogs/{logId}` cannot be updated by anyone (`update` denied) and may only be created or cascade-deleted during order deletion by an authorized admin. Optional PayPal and Card checkout URLs in `/settings/bankConfig` must strictly use `https://`.
6. **No banking credentials stored**: Bank PINs, passwords, CVVs, or OTPs are never accepted or persisted in any schema field.
7. **Bounded payloads & valid IDs**: Document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), all strings enforce explicit `.size()` bounds, product variations are bounded (`<= 16`), order line items are bounded (`<= 50`), and receipt uploads are restricted to image/PDF data URLs `<= 650 KB`.
8. **Public storefront configuration, theme, donations & verification**: Visitors may only `get` `/siteConfig/public` to render social media links, site colors (`canvasColor`, `primaryColor`, `accentColor`, `brandColor`), typography, branding/hero URLs, contact/copy overrides, PayPal donation settings, and site verification/AdSense settings across all origins; `list` and `delete` are denied, and `create`/`update` require an email-verified administrator (`isAdmin()`) with a bounded `socialLinks` array (`<= 20` entries), optional bounded `theme`, `donation`, and `verification` maps (strict meta tag attribute/key validation, `ca-pub-*` AdSense client ID regex, bounded `adsTxtDraft <= 4000`), and server timestamp.
9. **Private newsletter subscribers**: Public storefront visitors may only `create` `/subscribers/{subscriberId}` with a bounded valid email, language code, source, and `request.time` timestamp. Public `get`, `list`, `update`, and `delete` are denied to prevent email harvesting; only an authorized administrator may read, list, or delete subscriber records.
10. **Private customer appointments**: Public storefront visitors may only `create` `/appointments/{appointmentId}` with `status == "pending"`, bounded contact/schedule fields, and server timestamps (`request.time`). Public `get`, `list`, `update`, and `delete` are denied to protect visitor PII; only an authorized administrator may read, list, update status, or delete appointments.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Self-Confirmed Bank Transfer on Create**: Client submits `/orders/ord-1` with `paymentMethod: "bank_transfer"` and `status: "Payment Confirmed"`. -> `PERMISSION_DENIED`.
2. **Unauthenticated Bank Config Tampering**: Non-admin writes `/settings/bankConfig` with attacker's IBAN. -> `PERMISSION_DENIED`.
3. **Public Order Listing Scraping**: Unauthenticated visitor calls `list` on `/orders` to harvest customer emails/addresses/receipts. -> `PERMISSION_DENIED`.
4. **Public Single Order Read**: Unauthenticated visitor calls `get` on `/orders/{orderId}` to read a receipt. -> `PERMISSION_DENIED`.
5. **Non-Admin Order Status Update**: Authenticated non-admin updates `/orders/{orderId}` `status` to `"Payment Confirmed"`. -> `PERMISSION_DENIED`.
6. **Email Spoofing Without Verification**: Signed-in user whose token has `email: "najibsn07@gmail.com"` and `email_verified: false` tries to list `/orders`. -> `PERMISSION_DENIED`.
7. **Shadow Field Injection on Create**: Checkout or product payload adds unexpected ghost fields (`isAdminApproved: true` or `hiddenDiscount: 99`). -> `PERMISSION_DENIED` (blocked by `keys().hasOnly`).
8. **Timestamp Forgery**: Client creates `/orders/ord-2` or `/products/prod-2` with backdated `createdAt` not matching `request.time`. -> `PERMISSION_DENIED`.
9. **ID Poisoning**: Client writes `/orders/../../etc/passwd` or 500-char doc ID. -> `PERMISSION_DENIED` (`isValidId`).
10. **Oversized Receipt / DoW Attack**: Client submits a 5 MB string in `receiptDataUrl` or 200 items in `items`. -> `PERMISSION_DENIED`.
11. **Non-Admin Product Catalog Mutation**: Unauthenticated or non-admin user creates, updates price/stock, or deletes `/products/{productId}`. -> `PERMISSION_DENIED`.
12. **Self-Promotion to Admin**: Authenticated non-admin creates `/admins/{uid}` to grant themselves admin privileges. -> `PERMISSION_DENIED`.
13. **Public Newsletter Email Scraping**: Unauthenticated visitor calls `list` or `get` on `/subscribers` to harvest subscriber email addresses. -> `PERMISSION_DENIED`.
14. **Public Appointment Listing / Tampering**: Unauthenticated visitor calls `list` on `/appointments` or creates an appointment with pre-confirmed status (`status: "confirmed"`). -> `PERMISSION_DENIED`.
