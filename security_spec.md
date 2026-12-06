# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants

1. **First-Admin Bootstrap Lock (`config/bootstrap` & `admins/{uid}`)**:
   - Only a single administrator can bootstrap via `/admin/login` when `/config/bootstrap` does not yet exist.
   - Creating `/admins/{uid}` and `/config/bootstrap` MUST occur atomically in the same batch (`existsAfter`), and `request.auth.token.email_verified == true` is mandatory.
   - Once `/config/bootstrap` exists, no public user can create `/admins/{uid}`, update `/config/bootstrap`, or delete `/config/bootstrap`.
2. **Admin-Only CMS Mutations**:
   - Creating, updating, or deleting `blogs`, `categories`, `authors`, `media`, or `settings` requires `isVerifiedUser() && isAdmin()` (verified via `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`, never client claims).
3. **Referential Integrity on Blogs**:
   - Every `blogs/{blogId}` write validates that `categoryId` exists in `/categories/{categoryId}` and `authorId` exists in `/authors/{authorId}`.
4. **Public Read Isolation**:
   - Unauthenticated visitors can only `get` or `list` `blogs` where `status == 'published'`. Drafts, pending review, and scheduled posts are readable exclusively by verified admins.
5. **PII Isolation on Leads & Admins**:
   - All student admission leads are saved exclusively to Supabase via `/api/leads`. Direct client writes (`create`, `update`) to Firestore `/leads/{leadId}` are explicitly denied (`if false;`), and reading or deleting any legacy records is restricted to verified admins.
   - `admins/{uid}` contains admin email addresses; `get` is restricted to the owning admin or verified admin, and `list` is restricted to verified admins.
6. **Temporal & Field Immutability**:
   - `createdAt` must equal `request.time` on creation and never change on updates; `updatedAt` must equal `request.time` on updates; `createdBy` / `uploadedBy` must match `request.auth.uid` on creation and remain immutable.
7. **Persistent Uploaded Media Blobs (`public_media/{fileId}`)**:
   - Only verified admins can `create`, `list`, or `delete` `/public_media/{fileId}` documents, with strict mime allowlist, size limits (`<= 950000` base64 chars), `uploadedBy == request.auth.uid`, and `createdAt == request.time`. Public `get` is allowed strictly by exact UUID `isValidId(fileId)` so `/uploads/{fileId}.{ext}` survives container restarts without exposing collection enumeration.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Privilege Escalation on `admins/{uid}` after Bootstrap**: Authenticated non-admin tries to `create` `/admins/attackerUid` after `/config/bootstrap` already exists. -> `PERMISSION_DENIED`.
2. **Email Spoofing (Unverified Email)**: User signs up with unverified email (`email_verified: false`) and attempts to bootstrap `/admins/{uid}` + `/config/bootstrap`. -> `PERMISSION_DENIED`.
3. **Bootstrap Lock Tampering**: Authenticated user or admin attempts to delete or overwrite `/config/bootstrap`. -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on `blogs/{blogId}`**: Admin or user sends a blog document containing an extra ghost field `isFeaturedHack: true`. -> `PERMISSION_DENIED` (`hasOnly` rejects).
5. **Non-Admin Blog Creation/Publish**: Signed-in non-admin tries to create a `published` post in `/blogs/fake-post`. -> `PERMISSION_DENIED`.
6. **Public Draft / Pending Leak**: Unauthenticated visitor tries `get` on `/blogs/draft-post` where `status == 'draft'`. -> `PERMISSION_DENIED`.
7. **Unfiltered Blog List Scrape**: Unauthenticated visitor runs unfiltered `list` query on `/blogs` without `where('status', '==', 'published')`. -> `PERMISSION_DENIED` (`resource.data.status == 'published'` rejects).
8. **Lead PII Harvesting**: Authenticated non-admin tries `get` or `list` on `/leads`. -> `PERMISSION_DENIED`.
9. **Direct Firestore Lead Write Bypass**: Visitor or user attempts to `create` `/leads/lead1` in Firestore instead of routing through `/api/leads` to Supabase. -> `PERMISSION_DENIED`.
10. **ID Poisoning Attack**: Malicious client attempts write to `/blogs/` with a 500-character invalid ID containing `$` or spaces. -> `PERMISSION_DENIED` (`isValidId` rejects).
11. **Value Poisoning / Unbounded Content**: Write attempt to `/blogs/{id}` with `title` exceeding 220 characters or `faqs` array exceeding 20 items. -> `PERMISSION_DENIED`.
12. **Immutable Owner / Timestamp Bypass**: Update to `/blogs/{id}` attempting to modify `createdBy` or `createdAt` or omit `updatedAt == request.time`. -> `PERMISSION_DENIED`.
