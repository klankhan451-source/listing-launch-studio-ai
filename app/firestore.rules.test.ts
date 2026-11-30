/**
 * Security rules verification specification for Listing Launch Studio AI.
 * Run against Firebase Emulator Suite when available.
 */
export const dirtyDozenCases = [
  { id: 1, name: 'Unauthenticated read on /products/{id}', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email write on /products/{id}', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Cross-user get on /users/{victimUid}', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Unfiltered list query on /products', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Identity spoofing userId on create /products/{id}', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Ghost field injection isAdmin on /users/{uid}', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Ghost field injection on /products/{id} update', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Timestamp forgery on create /contentItems/{id}', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Immutable createdAt tampering on update /launchTasks/{id}', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Oversized features (>2500 chars) on /products/{id}', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unbounded or mistyped tags array on /contentItems/{id}', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'ID poisoning on /products/bad..id!', expected: 'PERMISSION_DENIED' },
];
