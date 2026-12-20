# Security Specification — CampusTask

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every document under `/users/{userId}` and its subcollections (`courses`, `tasks`, `dismissedNotifications`) belongs exclusively to `userId == request.auth.uid`. No user may read, list, create, update, or delete another user's records.
2. **Email Verification Gate**: Write operations require `request.auth.token.email_verified == true`.
3. **Referential Integrity**: A task cannot be created or updated with a `courseId` that does not exist (post-batch) under `/users/{userId}/courses/{courseId}`.
4. **Immutable Ownership & Creation Time**: `uid` / `ownerId` / `id` / `createdAt` can never be changed on update.
5. **Temporal Integrity**: `createdAt` and `updatedAt` (and `dismissedAt`) must strictly equal `request.time`.
6. **Strict Schema & Bounds**: Shadow/ghost fields are forbidden via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update. Every string has an explicit `.size()` limit matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Malicious Payloads
1. **Cross-User Read/Write**: User B attempts `get`/`create` on `/users/USER_A/tasks/task1` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: User with `email_verified: false` attempts to create a course -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Task**: User A creates `/users/USER_A/tasks/task1` with `ownerId: "USER_B"` -> `PERMISSION_DENIED`.
4. **Shadow/Ghost Field on Profile Create**: Payload adds `isAdmin: true` -> `PERMISSION_DENIED`.
5. **Shadow Update on Course**: Update adds `extraField: "hack"` -> `PERMISSION_DENIED`.
6. **Orphaned Task**: Task references non-existent `courseId: "missing-course"` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Document ID with invalid characters (`task$123` or 200-char string) -> `PERMISSION_DENIED`.
8. **Type Poisoning on Update**: Update sets `semester: "delapan"` or `priority: "Mendesak"` -> `PERMISSION_DENIED`.
9. **Oversized Description**: Task `description` exceeds 2000 characters -> `PERMISSION_DENIED`.
10. **Client-Spoofed Timestamp**: Create passes `createdAt: Timestamp(2020-01-01)` instead of `request.time` -> `PERMISSION_DENIED`.
11. **Immutable Field Mutation**: Update attempts to modify `createdAt` or `ownerId` -> `PERMISSION_DENIED`.
12. **Unbounded Array Injection**: Profile update passes `reminderDays: [0, 1, 2, 3, 4]` (size > 4) -> `PERMISSION_DENIED`.
