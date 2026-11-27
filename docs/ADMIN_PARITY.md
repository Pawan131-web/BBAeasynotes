# Admin Parity Checklist

This document tracks all existing admin functionality, screens, and API endpoints across the BBA Easy Notes admin interface to ensure zero regressions during the design system migration in Task X3.

---

## 1. Subjects (`/admin/subjects`, `/admin/subjects/new`, `/admin/subjects/[id]`, `/admin/subjects/[id]/edit`)
- [x] List all subjects with pagination (`GET /api/admin/subjects`)
- [x] Filter by university dropdown (loaded from `GET /api/admin/universities`)
- [x] Filter by semester (1–8)
- [x] Filter by publication status (All, Published, Draft)
- [x] Debounced search across name, slug, and course code
- [x] Optimistic publish/unpublish switch on rows (`PATCH /api/admin/subjects/:id`)
- [x] Check for `[VERIFY` markers before publishing a subject with units
- [x] Type-to-confirm delete subject modal (`DELETE /api/admin/subjects/:id`)
- [x] Row actions menu: Edit, Open Units, View on Site, Delete
- [x] Row selection with bulk publish and bulk unpublish (sequential execution with progress bar and failure summary)
- [x] Subject creation form (`POST /api/admin/subjects`) with validation:
  - [x] Basics section: Name, Slug, University, Semester
  - [x] Academic details section: Course Code, Credit Hours, Internal Marks, Board Marks, Domain dropdown (`src/constants/domains.js`)
  - [x] Display section: Description, Cover Image URL, isPublished switch
  - [x] Live right-hand "Cover preview" card component (`SubjectCoverPreview`)
- [x] Subject edit form (`PATCH /api/admin/subjects/:id`) with pre-populated values and verify-before-publish protection
- [x] Subject detail view (`/admin/subjects/[id]`):
  - [x] Subject header with status badge, course info, and quick actions (View live site, Edit, Publish/Unpublish, Delete)
  - [x] Units manager table with drag-free reordering via unit number, word count, verify markers count, and direct links
  - [x] Subject resources panel (syllabi, past papers, model questions, student notes)

---

## 2. Units (`/admin/subjects/[id]/units/new`, `/admin/subjects/[id]/units/[unitId]`)
- [x] Unit creation under subject (`POST /api/admin/subjects/:subjectId/units`)
- [x] Unit editing (`PATCH /api/admin/units/:id`)
- [x] Unit deletion with confirmation (`DELETE /api/admin/units/:id`)
- [x] Drag-free reordering via numeric unit number input
- [x] Markdown toolbar: Bold, Italic, Headings (H2/H3), Lists (bullet/number), Tables, Links
- [x] Live preview side-by-side on wide screens, tabs on mobile (`write` / `preview`)
- [x] Sanitized Markdown rendering using the exact public reader pipeline (`react-markdown`, `remark-gfm`, `rehype-sanitize`, `rehype-slug`, no `dangerouslySetInnerHTML`)
- [x] Real-time word count and estimated reading time
- [x] `[VERIFY` panel listing every placeholder tag with its line number and a "Jump to line" button
- [x] Local autosave in `localStorage` with prompt to restore uncommitted edits
- [x] Unsaved changes guard (warn on browser tab close or internal route change)
- [x] Keyboard shortcut `Ctrl+S` / `Cmd+S` to save

---

## 3. Resources (`/admin/resources`)
- [x] List all resources with pagination (`GET /api/admin/resources`)
- [x] Filter by resource type (`syllabus`, `past_paper`, `model_paper`, `student_note`)
- [x] Filter by moderation status (`isApproved=true` or `isApproved=false`)
- [x] Filter by subject / search query
- [x] Pending items sorted first by default
- [x] Optimistic approval toggle (`PATCH /api/admin/resources/:id` with `{ isApproved }`)
- [x] Add resource via slide-over Drawer with searchable subject picker (`POST /api/admin/subjects/:subjectId/resources`)
- [x] Edit resource via slide-over Drawer (`PATCH /api/admin/resources/:id`)
- [x] Delete resource with ConfirmDialog (`DELETE /api/admin/resources/:id`)

---

## 4. Notices (`/admin/notices`)
- [x] List notices and stories with pagination (`GET /api/admin/notices`)
- [x] Filter by type (`notice`, `story`)
- [x] Filter by publication status (All, Published, Draft)
- [x] Optimistic publish toggle (`PATCH /api/admin/notices/:id` with `{ isPublished }`)
- [x] Optimistic pin toggle (`PATCH /api/admin/notices/:id` with `{ isPinned }`)
- [x] Notice composer in slide-over Drawer / modal for creating and editing notices
- [x] Live preview for post and story reusing the public notice board preview components
- [x] Delete notice with ConfirmDialog (`DELETE /api/admin/notices/:id`)

---

## 5. Messages (`/admin/messages`)
- [x] Two-pane inbox layout: message list on left, message detail on right (stacked on mobile)
- [x] Filter by message type (`contact`, `request`)
- [x] Filter by status (`new`, `read`, `done`)
- [x] Keyboard navigation: `j` to select next, `k` to select previous
- [x] Mark as Read (`PATCH /api/admin/messages/:id` with `{ status: "read" }`)
- [x] Mark as Done (`PATCH /api/admin/messages/:id` with `{ status: "done" }`)
- [x] Delete message with ConfirmDialog (`DELETE /api/admin/messages/:id`)
- [x] Display email as plain text with 1-click copy button
- [x] Display message body strictly as sanitized plain text (preserving line breaks)

---

## 6. Review Queue (`/admin/review` & `/admin/review-queue`)
- [x] Centralized moderation queue for pending resources, draft subjects with units, and unverified units
- [x] Direct quick approval for pending resources (`PATCH /api/admin/resources/:id`)
- [x] Direct quick rejection/deletion for invalid submissions with ConfirmDialog (`DELETE /api/admin/resources/:id`)
- [x] Fast deep-links to edit draft subjects and unit markers

---

## 7. Universities (`/admin/universities`)
- [x] List all universities from `GET /api/admin/universities`
- [x] Clear callout / note that universities are fixed in code
- [x] Deep-links to filter subjects by university (`/admin/subjects?universityId=:id`)

---

## 8. Account & Security (`/admin/account`)
- [x] Change Password form (`POST /api/admin/account/password` with `currentPassword`, `newPassword`)
- [x] Automatic session clear & redirect to `/admin/login` upon password change
- [x] "Log out of all devices" button (`POST /api/admin/account/logout-all`) with confirmation
- [x] Theme selector (Light, Dark, System) integrated with `ThemeContext` and `localStorage`

---

## 9. Universal Guarantees
- [x] Loading states (skeletons), empty states, and error states on every list/screen
- [x] Inline field error display mapping to backend validation errors
- [x] All delete actions gated by accessible `ConfirmDialog`
- [x] 401 / 403 responses automatically redirect to `/admin/login`
- [x] No `dangerouslySetInnerHTML` anywhere
- [x] Design tokens strictly scoped to `.admin-root`
- [x] Production build (`npm run build`) compiles with zero errors
