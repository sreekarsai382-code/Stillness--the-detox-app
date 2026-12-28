# Stillness Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: A `UserAccount` at `/users/{userId}` may only be read, created, or updated by `request.auth.uid == userId` with `request.auth.token.email_verified == true`. Collection listing (`allow list`) is completely denied.
2. **Master Gate on Workspace Sync**: A `DetoxWorkspace` at `/users/{userId}/workspace/{workspaceId}` cannot be created or updated unless the parent `/users/{userId}` document exists, `ownerId == request.auth.uid`, and all array lengths remain bounded (`apps <= 50`, `domains <= 50`, `schedules <= 25`, `sessions <= 50`, `intercepts <= 60`, `dailySeries <= 14`).
3. **Immutable Identity & Server Timestamps**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **No Shadow Fields**: Both `create` and `update` reject any unexpected keys via `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice`.
2. Authenticated `bob` reading `/users/alice` (cross-user PII theft).
3. `alice` creating `/users/alice` with `uid: "bob"` (identity spoofing).
4. `alice` creating `/users/alice` with `email_verified: false` (spoofed unverified token).
5. `alice` creating `/users/alice` with shadow field `isAdmin: true`.
6. `alice` creating `/users/alice` with client-supplied past timestamp `createdAt` != `request.time`.
7. `alice` updating `/users/alice` to mutate `uid` or `createdAt` (immutable field tampering).
8. `alice` creating `/users/alice/workspace/primary` without parent `/users/alice` existing (Master Gate bypass).
9. `alice` creating `/users/alice/workspace/primary` with `ownerId: "bob"`.
10. `alice` creating `/users/alice/workspace/primary` with `dailyGoalMinutes: 99999` (out-of-bounds value poisoning).
11. `alice` creating `/users/alice/workspace/primary` with `apps` array of 51 items (unbounded array DoS).
12. `alice` updating `/users/alice/workspace/primary` with an unexpected shadow field `planTier: "pro"`.
