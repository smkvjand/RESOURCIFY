# RESOURCIFY Security Spec

## Data Invariants
1. Default deny on all unmatched paths.
2. Users cannot self-assign `admin` role or verify their own organisation (`verificationStatus` starts as `unverified` or `pending`, never `verified` on client create).
3. PII (`email`, `phone`) is isolated under `/users/{userId}/private/info` readable only by owner or verified admin.
4. `resources`, `requests`, `resourceNeeds`, `transfers`, `savedResources`, and `reports` enforce strict `hasAll` / `hasOnly` keys on create and `affectedKeys().hasOnly(...)` on update.
5. Immutable fields (`createdAt`, `createdBy`, `ownerUid`) cannot change on update.
6. Transfers reaching `completed` or `cancelled` are locked from non-admin modification.
7. List queries on private collections (`requests`, `transfers`, `savedResources`, `reports`) enforce `resource.data` ownership predicates directly in rules.

## Negative Test Payloads ("Dirty Dozen")
1. Unauthenticated write to `/resources/res-1` -> DENIED.
2. User creating `/users/{uid}` with `role: "admin"` -> DENIED.
3. User creating `/organisations/org-1` with `verificationStatus: "verified"` -> DENIED.
4. User updating another org's `/organisations/org-2` -> DENIED.
5. User injecting extra ghost field `isVerified: true` on `/resources/res-1` -> DENIED.
6. User spoofing `createdBy` to another UID on `/resources/res-1` -> DENIED.
7. User updating `/users/{otherUid}/private/info` -> DENIED.
8. Non-admin reading `/reports/rep-1` -> DENIED.
9. User updating completed transfer `/transfers/trf-1` status back to `approved` -> DENIED.
10. Unverified email trying admin action with `email == 'smkvjand@gmail.com'` -> DENIED.
11. User injecting 2KB ID string into `/resources/{badId}` -> DENIED.
12. User forging client `createdAt` timestamp differing from `request.time` -> DENIED.
