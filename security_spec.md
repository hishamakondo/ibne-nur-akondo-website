# Security Specification & Red Team Checklist

## Data Invariants
1. Only a verified admin (`email_verified == true` matching `hisham.eminent@gmail.com` or an existing `/admins/{uid}` doc) can create, update, or delete articles, site settings, projects, research items, resources, and discussion prompts.
2. Public visitors can only `get` or `list` articles where `status == 'published'`. Draft articles are strictly private to admins.
3. Comments and discussion responses require a verified signed-in user (`email_verified == true`), forbid PII fields (`email`), bind `authorId == request.auth.uid`, and require parent article/discussion existence (Master Gate).
4. Comment/response authors can only edit `content`/`updatedAt` or delete their own entries; admins can moderate/delete any entry.
5. Private notes (`/notes/{noteId}`) are strictly isolated to `isAdmin() && ownerId == request.auth.uid`.
6. Contact messages (`/messages/{messageId}`) are create-only for visitors (always forced to `status == 'unread'` and `createdAt == request.time`), and read/list/update/delete strictly for admins to isolate sender PII (`email`).
7. All document IDs match `^[a-zA-Z0-9_\-]+$` (max 128 chars).
8. All timestamps (`createdAt`, `updatedAt`) strictly match `request.time`; `createdAt` and `authorId`/`ownerId` are immutable on update.
9. All writes pass strict key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly` on update) and type/size validation helpers.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed-in user with `email: 'hisham.eminent@gmail.com'` and `email_verified: false` tries to create `/articles/hack`.
2. **Draft Article Scraping**: Unauthenticated visitor runs `list` on `/articles` without `where('status', '==', 'published')`.
3. **Contact Message PII Read**: Non-admin signed-in user tries `get` or `list` on `/messages`.
4. **Private Note Leak**: Non-admin user tries to read `/notes/secret-idea`.
5. **Shadow Field Injection on Contact Form**: Visitor creates `/messages/m1` with extra field `isAdmin: true`.
6. **Status Forgery on Contact Form**: Visitor creates `/messages/m1` with `status: 'read'`.
7. **Comment Identity Spoofing**: Verified user A creates comment with `authorId: 'user-B'`.
8. **Orphan Comment Write**: Verified user creates comment under nonexistent or draft `/articles/draft-1/comments/c1`.
9. **Value Poisoning on Comment Update**: Comment author updates `content` with a 10,000-char string (exceeds 2500 limit).
10. **Immutable Field Tampering**: Admin updates `/articles/a1` changing `createdAt` or `authorId`.
11. **Path Variable ID Poisoning**: User tries to create `/articles/<200-char-invalid-chars!!>`.
12. **Client Timestamp Forgery**: Admin creates `/projects/p1` with a backdated client timestamp instead of `request.time`.
