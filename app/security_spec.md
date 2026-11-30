# Firestore Security Specification — Listing Launch Studio AI

## 1. Data Invariants
1. **Strict Ownership**: Every document in `/users/{userId}`, `/products/{productId}`, `/contentItems/{contentId}`, and `/launchTasks/{taskId}` belongs to a single verified Firebase Auth user (`uid == request.auth.uid`). No cross-user reads, queries, updates, or deletes are permitted.
2. **Verified Identity**: All read and write operations require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Immutable Ownership & Creation Timestamps**: `userId` / `uid` and `createdAt` can never be changed after creation. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **Strict Key & Size Boundaries**: Every write enforces `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update, with explicit `.size()` limits on all strings and bounded arrays (`tags.size() <= 20`).
5. **Path ID Hardening**: All document IDs (`userId`, `productId`, `contentId`, `taskId`) must match `^[a-zA-Z0-9_-]+$` and be `<= 128` chars on single-document operations.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read on `/products/{id}`**: `auth = null` -> DENIED.
2. **Unverified email write on `/products/{id}`**: `auth.token.email_verified = false` -> DENIED.
3. **Cross-user `get` on `/users/victimUid` by `attackerUid`**: -> DENIED.
4. **Cross-user `list` query on `/products` without `where('userId', '==', auth.uid)`**: -> DENIED by `allow list: if isVerifiedUser() && existing().userId == request.auth.uid`.
5. **Identity spoofing on create `/products/{id}`**: `userId: "victimUid"` while authenticated as `attackerUid` -> DENIED.
6. **Shadow/ghost field injection on `/users/{uid}`**: adding `isAdmin: true` or `credits: 9999` -> DENIED by `hasOnly(...)`.
7. **Shadow/ghost field injection on `/products/{id}` update**: updating `userId` or adding `verified: true` -> DENIED by `affectedKeys().hasOnly(...)`.
8. **Timestamp forgery on create `/contentItems/{id}`**: passing a client Date instead of `serverTimestamp()` (`request.time`) -> DENIED.
9. **Immutable `createdAt` tampering on update `/launchTasks/{id}`**: modifying `createdAt` -> DENIED.
10. **Oversized payload / Denial of Wallet on `/products/{id}`**: `features` string of 10,000 chars (>2500 limit) -> DENIED.
11. **Unbounded or mistyped array on `/contentItems/{id}`**: `tags` with 25 items (>20 limit) or `tags[0] = 123` -> DENIED.
12. **Path traversal / ID poisoning on `/products/bad..id!`**: invalid doc ID -> DENIED by `isValidId()`.
