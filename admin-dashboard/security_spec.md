# Firestore Security Specification - LMS Admin Dashboard

## 1. Data Invariants
- **Categories**: Must have non-empty name and emoji strings.
- **Courses**: `price` cannot be negative. If `isFree` is true, `price` must be 0. `status` must be valid enum.
- **Users**: `email` must match a valid string format. `role` is immutable for the user themselves (only admins can change it).
- **Orders**: Amount must be non-negative. Linkage to `userId` and `courseId` must exist.
- **Notifications**: Must have a title and message.

## 2. The "Dirty Dozen" Payloads (Forbidden)

### Identity Spoofing
1. Create a course with `authorId` pointing to another user.
2. Update a user profile role to "Admin" as a "Student".
3. Create an order for a different user.

### Integrity Violations
4. Create a course with negative price.
5. Create a lesson with a 2MB string for name.
6. Inject a script tag into a notification message.
7. Update `createdAt` timestamp.

### Update-Gaps (Shadow Updates)
8. Update a course but include `isVerifiedBySystem: true` (GHOST field).
9. Join a course but try to update the `price` in the same write.

### Resource Exhaustion
10. Send a 1.5MB document ID for a notification. (Handled by `isValidId`)
11. Create a course with 10,000 empty lessons. (Handled by size limits)

### Access Control
12. Read a user profile that is not your own (PII Leak).

## 3. Test Runner Configuration (firestore.rules.test.ts)

Plan for testing:
- Mock `request.auth` for Admin, User, and Unauthenticated.
- Verify `PERMISSION_DENIED` on all Dirty Dozen payloads.
- Verify `ALLOWED` for Admin dashboard operations.
