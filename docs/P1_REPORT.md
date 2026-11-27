# Task P1 Audit & Repair Report — Controls, Forms, Search & Links

- **Scope:** Public site (`src/app/**` and `src/components/**` excluding `admin`)
- **Rules:** `frontend/docs/DESIGN_FREEZE.md` and `frontend/docs/CONNECT_RULES.md` (zero visual changes to existing components, zero backend/env/package changes, no invented pages)

---

## 1. Forms, Modals & Subscribe / Sign-Up Controls

| Control | File | Status | Details |
| --- | --- | --- | --- |
| **Footer "Send Us a Message" modal** | `src/components/Footer.js` | **Fixed (wired to API)** | Previously faked submission with `setTimeout(..., 800)`. Now calls `sendMessage()` in `src/lib/api.js` with `type: "request"` (when topic is `"Notes & Study Material Request"`) or `type: "contact"` (all other topics), hidden honeypot field `website`, exact API validation limits (`name` 2–80, valid `email` ≤ 120, `message` 10–2000 including topic prefix), per-field inline errors, disabled submit while sending, friendly `400` / `429` / network error banner, and success state on `201`. Visual styling is unchanged. |
| **Notice Board "Request a Post" modal** | `src/components/home/NoticeBoardFeed.js` | **Already working** | Wired to `sendMessage({ type: "request", name, email, message, website })` with hidden honeypot, API-matching validation, per-field errors, success state, and friendly `400` / `429` messages. |
| **Subject Study Room "Suggest a note" / "Request these notes" modal** | `src/components/notes/SubjectDetailClient.js` | **Already working** | Wired to `sendMessage({ type: "request", name, email, message, website })` (prefixed with subject name & slug), hidden honeypot, API-matching validation, per-field errors, success state, and friendly `400` / `429` messages. |
| **Header "Log in" / "Sign up" modal** | `src/components/AuthModal.js` (opened from `src/components/Header.js`) | **Already labeled honestly** | Displays `"Log In Coming Soon!"` / `"Sign Up Coming Soon!"` with no form submission; only closes the dialog. |
| **Practice Tests section** | `src/components/home/PracticeTestsSection.js` | **Already labeled honestly** | Labeled `"Coming soon"` with inert CTA badge (`aria-disabled="true"`) and inert sample options. |
| **Newsletter / Subscribe forms** | — | **None exist** | Verified no newsletter or subscribe forms exist on the public site. |

---

## 2. Search Flow Verification

| Entry Point | File | Query Sent | Verified `/notes` Handling (`src/components/notes/NotesLibraryClient.js`) |
| --- | --- | --- | --- |
| **Header Search** (desktop magnifier & mobile menu link) | `src/components/Header.js` (lines 163, 246) | **Fixed:** `/search` (404) → `/notes` | Opens `/notes` with `BookSpineFilter` search bar ready. |
| **Hero Search Console** (University, Semester, Subject keyword) | `src/components/home/HeroSection.js` (lines 231–248) | **Fixed to canonical params:** `/notes?university=<slug>&semester=<1-8>&search=<query>` (previously sent legacy `uni`, `sem`, `q`) | `NotesLibraryClient` reads `university` (validated slug via `isValidSlug` + alias map), `semester` (`1`–`8`), and `search` (trimmed ≤ 100 chars), syncs them into `BookSpineFilter` & `searchInput`, and passes them directly to `getSubjects({ university, semester, search, sort, page, limit })`. |
| **Hero "Popular" Quick Links** | `src/components/home/HeroSection.js` (lines 9–14) & `src/data/homeData.js` (lines 1–6) | `/notes?search=Financial+Accounting`, `/notes?search=Principles+of+Management`, `/notes?search=Business+Statistics`, `/notes?search=Marketing` | `NotesLibraryClient` reads `searchParams.get("search")` into `urlSearch` & `searchInput` and passes `search` to `getSubjects()`. |

---

## 3. Complete Public Link (`href` & `router.push`) Audit

### Existing Public Routes in `src/app/`
`/` · `/about-bba` · `/about-us` · `/colleges` · `/notes` · `/notes/[slug]` · `/notes/[slug]/read` · `/result` · `/results` · `/universities`

### A. Broken Internal Links Fixed (pointed to existing routes)

| File | Original `href` | Issue | Fixed `href` |
| --- | --- | --- | --- |
| `src/components/Header.js` (lines 163, 246) | `/search` | Route does not exist (404) | `/notes` |
| `src/components/AnnouncementBar.js` (line 25) | `/past-questions?sem=5` | Route `/past-questions` does not exist (404) | `/notes?semester=5` |
| `src/components/home/StudyResourcesSection.js` (line 20) | `/syllabus` | Route `/syllabus` does not exist (404) | `/notes` |
| `src/components/home/StudyResourcesSection.js` (line 50) | `/past-questions` | Route `/past-questions` does not exist (404) | `/notes` |
| `src/components/home/StudyResourcesSection.js` (line 65) | `/model-papers` | Route `/model-papers` does not exist (404) | `/notes` |
| `src/components/home/UniversitySection.js` (lines 40, 48, 80, 96, 104) | `/universities/pu` | Dynamic `/universities/[slug]` does not exist (404) | `/notes?university=pokhara-university` |
| `src/components/home/UniversitySection.js` (lines 56, 88) | `/universities/tu` | Dynamic `/universities/[slug]` does not exist (404) | `/notes?university=tribhuvan-university` |
| `src/components/home/UniversitySection.js` (line 64) | `/universities/ku` | Dynamic `/universities/[slug]` does not exist (404) | `/notes?university=kathmandu-university` |
| `src/components/Footer.js` (lines 51–53) | `/notes?format=syllabus`, `/notes?format=past-questions`, `/notes?format=model-papers` | `format` param ignored by `/notes` | `/notes` |
| `src/components/Footer.js` (lines 57–60) | `/notes?uni=tu`, `pu`, `ku`, `pu-east` | Legacy short params | `/notes?university=tribhuvan-university`, `pokhara-university`, `kathmandu-university`, `purbanchal-university` |
| `src/components/Footer.js` (line 67) | `/#notice-board` | No `#notice-board` anchor exists on `/` | Button styled identically that dispatches `open-floating-notice-board` (handled by `FloatingNoticeBoard.js` to open the Notice Board dock directly) |

### B. Verified Working Internal Links (no change needed)
- `src/app/not-found.js`: `/`, `/notes`
- `src/components/Header.js` + `src/data/navigation.js` (`NAV_LINKS`): `/`, `/notes`, `/about-bba`, `/universities`, `/results`, `/about-us`
- `src/components/Footer.js`: `/`, `/notes`, `/about-bba`, `/results`, `/about-us`
- `src/components/about/AboutUsSection.js`: `/notes`
- `src/components/bba-info/BbaInfoSection.js`: `/notes`, `/universities`
- `src/components/home/BbaGlanceSection.js` + `src/data/homeData.js`: `/universities`
- `src/components/home/CtaBanner.js`: `/universities`
- `src/components/home/HeroSection.js`: `/notes`, `/notes?search=...`
- `src/components/home/NoticeBoardFeed.js`: `/` (plus external safe `notice.videoUrl`)
- `src/components/home/StudyResourcesSection.js`: `/notes`, `/results`
- `src/components/home/UniversitySection.js`: `/notes?university=<slug>`, `/universities`
- `src/components/notes/NotesCard.js`: `/notes/[slug]`
- `src/components/notes/NotesLibraryClient.js`: `router.push("/notes?...")`
- `src/components/notes/SubjectDetailClient.js`: `/notes`, `/notes?university=<slug>`, `/notes/[slug]/read?unit=<n>`, safe external `res.url`
- `src/components/notes/UniversalNotesReader.js`: `/notes`, `/notes/[slug]`, `/notes/[slug]/read?unit=<n>`, `#<heading-id>`, safe external `res.url`
- `src/components/results/RealTimeCosmicClock.js`: `/`

### C. Unused / Legacy Files Referencing Unbuilt Pages (not rendered anywhere)
These files are not imported by any active route, so they cannot produce 404s for visitors, but they still reference unbuilt pages (`/syllabus`, `/past-questions`, `/model-papers`, `/practice-tests`, `/contact`, `/notices`):
- `src/components/home/HeroSlideshow.js` (unreferenced): `/past-questions?sem=5`, `/contact?ref=sponsored`, `/notices`
- `src/data/navigation.js` (`STUDY_LINKS` & `SITE_LINKS`, both unreferenced): `/syllabus`, `/past-questions`, `/model-papers`, `/practice-tests`, `/contact`

### D. Placeholder Social, Telegram & Email URLs (left untouched — replace with your real URLs)

| File | Line(s) | Current URL | Notes |
| --- | --- | --- | --- |
| `src/components/Footer.js` | 104, 117, 130 | `https://instagram.com`, `https://x.com`, `https://youtube.com` | Generic root URLs without real profile handles |
| `src/components/Footer.js` | 143 | `https://t.me/bbaeasynotes` | Verify this is your live Telegram channel/group |
| `src/components/Footer.js` | 160 | `mailto:hello@bbaeasynotes.com` | Verify this is your active contact inbox |
| `src/components/home/CtaBanner.js` | 27 | `https://t.me/bbaeasynotes` | Verify this is your live Telegram group |
| `src/components/about/AboutUsSection.js` | 565 | `mailto:admin@bbaeasynotes.com` | Verify this is your active admin/contact email |
| `src/components/results/RealTimeCosmicClock.js` | 220, 229, 238, 247, 256, 265 | `https://facebook.com`, `https://twitter.com`, `https://linkedin.com`, `https://youtube.com`, `https://instagram.com`, `https://github.com` | Generic root social URLs without real profile handles |

---

## 4. Buttons That Do Nothing & Leftover Dev Text

- **Buttons that do nothing:** **None** on any active public page. Every `<button>` across `src/app` and `src/components` either has a working `onClick` handler or is `type="submit"` inside a wired `<form>`. Inert "Coming soon" controls (`PracticeTestsSection.js`) are rendered as non-interactive `<span>`/`<div>` elements clearly labeled `"Coming soon"`.
- **Leftover `console.log`:** **0** hits across the public codebase. *(Only `src/app/error.js:8` has `console.error(error)` inside Next.js's global error boundary, which is standard.)*
- **Leftover `TODO` / `FIXME`:** **0** hits.
- **Leftover `"lorem ipsum"`:** **0** hits.
- **Leftover `"dummy"`:** **0** hits.
