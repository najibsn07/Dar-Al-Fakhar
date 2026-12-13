/**
 * Security Rules Verification Spec (Dirty Dozen Adversarial Payloads)
 * Maps directly to security_spec.md invariants enforced in firestore.rules.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Self-confirmed bank transfer on create',
    operation: 'create',
    path: '/orders/ord_001',
    payload: { paymentMethod: 'bank_transfer', status: 'Payment Confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unauthenticated bankConfig write',
    operation: 'write',
    path: '/settings/bankConfig',
    payload: { bankName: 'Attacker Bank', iban: 'XX00' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Public order list scraping',
    operation: 'list',
    path: '/orders',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Public single order read (PII & receipt leak)',
    operation: 'get',
    path: '/orders/ord_001',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Non-admin order status mutation',
    operation: 'update',
    path: '/orders/ord_001',
    payload: { status: 'Payment Confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Unverified email admin spoof',
    operation: 'list',
    path: '/orders',
    auth: { email: 'najibsn07@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Shadow field injection on checkout create',
    operation: 'create',
    path: '/orders/ord_002',
    payload: { status: 'Awaiting Payment', isAdminApproved: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Backdated createdAt timestamp forgery',
    operation: 'create',
    path: '/orders/ord_003',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Invalid document ID injection',
    operation: 'create',
    path: '/orders/bad$id!',
    payload: { status: 'Awaiting Payment' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Oversized receipt payload DoW',
    operation: 'create',
    path: '/orders/ord_004',
    payload: { receiptDataUrl: 'data:image/png;base64,...(>650KB)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Non-admin product catalog price/stock tampering',
    operation: 'update',
    path: '/products/fez-imperial-amphora',
    payload: { inStock: false, variants: [{ priceEur: 1 }] },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Self-promotion to /admins/{uid}',
    operation: 'create',
    path: '/admins/attacker_uid',
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '13. Public newsletter subscriber scraping',
    operation: 'list',
    path: '/subscribers',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '14. Public appointment scraping or pre-confirmed status',
    operation: 'create',
    path: '/appointments/rdv_001',
    payload: { status: 'confirmed', email: 'visitor@example.com' },
    expected: 'PERMISSION_DENIED',
  },
] as const;
