# BF1 Findings — Diagnostic Report on Library Book Cards Regression

**Task:** BF1 (Regression Fix on `/notes` 3D Book Cards)  
**Baseline Commit:** `bde75d2` ("Before connecting the API")  
**First Commit Modifying Book Card Behavior:** `d2c3916` ("Frontend connected to API (F1 to F5)")  
**Status:** DIAGNOSIS COMPLETE — READY FOR REMEDIATION  

---

## 1. Commit History & Progression Analysis

### 1.1 Git Log of Affected Components
- `git log --oneline src/components/notes/NotesCard.js`:
  - `d2c3916` Frontend connected to API (F1 to F5): Replaced the owner's 5 bespoke hardcoded covers (`pom`, `fa`, `mm`, `e-com`, `bl`) and monolithic 3D shell in `NotesCard.js` with an API-driven card layout using `SubjectIcon` and domain badge styles.
  - `bde75d2` Before connecting the API: The canonical reference implementation of the owner's 3D hardcover cards, featuring closed books at rest, smooth 3D cover open swing (-27deg) on hover, pure white-on-slate inside page, and custom handcrafted covers.
- `git log --oneline src/app/globals.css`:
  - `bde75d2`: Introduced `.book-3d-wrapper` (perspective 1200px, preserve-3d), `.book-3d-cover-hinge` (transform-origin 0% 50%, no resting transform = closed), `.group:hover .book-3d-cover-hinge` (`rotateY(-27deg)`), and `.book-3d-inside-page` (`rotateY(-6deg)` on hover).
  - Subsequent uncommitted working-tree edits: Added temporary `transform: rotateY(-11deg) !important;` to `.book-3d-cover-hinge` at rest and `transform: rotateY(-2deg) !important;` to `.book-3d-inside-page` at rest.

---

## 2. Comprehensive Git Diff vs. `bde75d2` (CSS, Shell, Layout, Typography)

| Property / Area | Canonical `bde75d2` State | Current Working Tree State | Regression / Conflict Identified |
|---|---|---|---|
| **Resting Cover Transform** | `none` (defaults to `rotateY(0deg)`) — book is **100% closed at rest** | `transform: rotateY(-11deg) !important;` | **Symptom 1:** All books appeared permanently open at rest, breaking the open/close swing interaction. |
| **Resting Inside Page Transform** | `none` (0deg flat) | `transform: rotateY(-2deg) !important;` | Inside page pre-lifted at rest instead of lifting only when cover opens. |
| **Hover Cover Transform** | `transform: rotateY(-27deg) !important;` with `box-shadow: -4px 0 10px rgba(0,0,0,0.35), 18px 16px 36px rgba(0,0,0,0.45)` | `transform: rotateY(-28deg) !important;` with `box-shadow: -4px 0 12px...` | Functionally identical swing angle (-27deg vs -28deg), but resting state prevented the open/close feeling. |
| **Hover Inside Page Transform** | `transform: rotateY(-6deg) !important;` | `transform: rotateY(-6deg) !important;` | Identical. |
| **Perspective & 3D Context** | `.book-3d-wrapper`: `perspective: 1200px; transform-style: preserve-3d;` | `.book-3d-wrapper`: `perspective: 1200px; transform-style: preserve-3d;` | Preserved, but redundant nested wrappers in some templates threatened 3D flatness. |
| **Prefers Reduced Motion** | Implicit browser handling (no override) | In `fx.css`: Global `[class*="fx-"]` has `animation: none; transition: none; transform: none;`. No book rule forced open state. | Under reduced motion, books must remain **closed at rest** (`transform: none`) with subtle instant state change on hover/focus. |
| **Focus-Visible & Keyboard** | Standard anchor focus outline | Missing explicit `.group:focus-visible` / `.group:focus-within` on cover hinge | Keyboard navigation did not trigger cover opening; needs `group-focus-visible` support. |
| **Spine & Hinge Alignment** | Shell draws `BookSpine` (`w-3.5 sm:w-4`, `z-30`) over cover `left-[13px] sm:left-[15px]` (`z-20`) | Subpixel rounding or cover rotation exposed underlying cream/gray inside page | **Symptom 2:** A light-gray vertical strip appeared on the left edge of the cover beside the dark spine. |
| **Redundant Anatomy Layers** | Shell solely draws spine, page edges, and inside page | `EmblemCover` and `GeneratedCoverFace` drew redundant Layer 7: Left spine groove shadow, right page rim, and diagonal gloss | **Step 3 violation:** Cover components were duplicating shell anatomy. |
| **Label Zone & Collision** | `OriginalMMCover` had quote on left, `SEMESTER 3` on right; no "Coming soon" pill in demo | `TemplateT3` positioned `SEMESTER {semNum}` at top-right; `ComingSoonCornerBadge` also anchored at `top-2.5 right-2.5 z-30` | **Symptom 3:** The yellow "Coming soon" pill overlapped directly on top of the "SEMESTER N" text. |
| **Typography & Font Leaks** | `Alex Brush` cursive script was used **exclusively** on `pom` (`OriginalPOMCover`) for `"Principles of"` | `TemplateT1.js` used `font-['Alex_Brush',cursive]` for all titles with a prefix (e.g. `Foundation of Business Management`) | **Symptom 4:** Handwriting font leaked to other subjects like `Foundation of Business Management`. |
| **Image Quality & Fallbacks** | 5 handcrafted original covers with vetted assets | 76 subjects mapped to `/covers/<slug>.webp`, including flat diagrams and blotchy scans | **Symptom 5:** Flat color blocks (`tu-business-mathematics-i`), blotchy bleedthrough pictures (`tu-english-i`), and real people (`tu-fundamentals-of-selling`). |

---

## 3. Specific Diagnostic Checks

1. **Did a `prefers-reduced-motion` rule or the fx kit force a final "open" state?**  
   *No.* Neither `src/components/fx/fx.css` nor `globals.css` forced an open state under reduced motion. The permanent open state was directly caused by the uncommitted CSS rule `.book-3d-cover-hinge { transform: rotateY(-11deg) !important; }` in `globals.css`.
2. **Was a hover class applied permanently?**  
   *No.* No persistent hover class was present in the DOM. The resting CSS transform simulated a permanent partial hover.
3. **Did cover components draw their own spine or page-edge layers on top of the shell's?**  
   *Yes.* `EmblemCover.js` and `GeneratedCoverFace.js` contained an explicit "LAYER 7: BOOK EFFECTS" with an inner spine groove shadow (`w-3`), page-edge highlight (`w-[2px]`), and diagonal gloss sheen. In addition, `TemplateT1` through `TemplateT6` had individual left shadow overlays (`w-3` / `w-3.5`) overlapping the shell's spine groove.
4. **Did any wrapper add a transform that breaks the 3D context?**  
   *No.* The 3D context remained intact with `perspective: 1200px` on `.book-3d-wrapper`. However, tucking and subpixel offsets between `BookSpine` (`left: 0`, `w-3.5 sm:w-4`) and the cover (`left: 13px sm:15px`) created the gray gap beside the dark spine when tilted.

---

## 4. Image Quality Audit & Fallback Roster (Step 6)

In accordance with Step 6 of Task BF1, any subject cover whose image is a flat color block, blotchy, contains real persons, or lacks a valid credit row must fall back to the official BBA Easy Notes brand cover (`TemplateT6`).

| Subject Slug | Subject Title | Current Asset | Issue Observed | Action Taken |
|---|---|---|---|---|
| `tu-business-mathematics-i` | Business Mathematics - I | `/covers/tu-business-mathematics-i.webp` (2.5 KB) | **Flat color block** (monochrome GoldenSquare geometric block, diff=111, size < 3KB) | **Fallback to T6** |
| `tu-internet-marketing` | Internet Marketing | `/covers/tu-internet-marketing.webp` (2.9 KB) | **Flat diagram block** (low-contrast schematic, size < 3KB) | **Fallback to T6** |
| `tu-english-i` | English - I | `/covers/tu-english-i.webp` | **Blotchy picture** (Levenger blue fountain pen ink bleeding through notebook paper; high noise) | **Fallback to T6** |
| `tu-fundamentals-of-selling` | Fundamentals of Selling | `/covers/tu-fundamentals-of-selling.webp` | **Real persons** (identifiable human politicians attending Olympics; violates anonymity rule) | **Fallback to T6** |
| `tu-social-entrepreneurship` | Social Entrepreneurship | `/covers/tu-social-entrepreneurship.webp` | **Unsuitable subject matter** (street litter / fireworks trash on pavement) | **Fallback to T6** |

All other 71 subjects possess valid, high-resolution credited photography from Wikimedia Commons under Creative Commons / Public Domain licenses and remain on their assigned templates T1–T5.

---

## 5. Remediation Plan

1. **Card Shell & CSS (`globals.css`)**:
   - Restore `.book-3d-cover-hinge` to `transform: none` at rest (fully closed book).
   - Restore `.book-3d-inside-page` to `transform: none` at rest.
   - Maintain hover swing `.group:hover .book-3d-cover-hinge { transform: rotateY(-27deg) !important; }` and `.group:focus-visible .book-3d-cover-hinge { transform: rotateY(-27deg) !important; }`.
   - Add explicit `@media (prefers-reduced-motion: reduce)` block: book remains closed at rest (`transform: none !important`), and hover/focus performs an instant subtle tilt (`rotateY(-8deg) !important; transition: none !important;`).
2. **Gray Strip Removal (`BookAnatomy.js` & templates)**:
   - Ensure the cover tucks 1.5px under the spine: `left-[12px] sm:left-[14px] z-20` under spine `w-3.5 sm:w-4 z-30`.
   - Remove redundant spine/groove/gloss layers from `EmblemCover.js` and `GeneratedCoverFace.js`.
3. **Label Zone & Collision Avoidance (`TemplateT3.js` & all templates)**:
   - In `TemplateT3.js`: When `isComingSoon` is true, shift or pad the semester header so `SEMESTER {semNum}` never collides with the yellow "Coming soon" pill or university badges.
   - Ensure all templates have safe margins at 220px, 270px, and 280px widths.
4. **Typography & Font Stack Isolation (`TemplateT1.js`)**:
   - Replace `font-['Alex_Brush',cursive]` in `TemplateT1.js` with `font-['Cormorant_Garamond',serif] font-semibold italic` or `font-['Playfair_Display',serif]`.
   - Preserve `font-['Alex_Brush',cursive]` **strictly and exclusively** in `OriginalCovers.js` for the owner's original `OriginalPOMCover` (`pom`).
5. **Image Fallback Mapping (`bookCoverSelection.js`)**:
   - Set `template: "T6"` and `isFallbackT6: true` for `tu-business-mathematics-i`, `tu-internet-marketing`, `tu-english-i`, `tu-fundamentals-of-selling`, and `tu-social-entrepreneurship`.

---

## 6. Left Edge Hinge Seam Fix (White Mark Elimination)

### 6.1 Root Cause
When `.book-3d-cover-hinge` swings open (-27deg) and `.book-3d-inside-page` swings open (-6deg), the 3D perspective projection and Blink's 3D sorting exposed a 26px vertical strip of `InsideFirstPage`'s cream/white background (`#FDFBF7`) and notes preview lines beside the spine from `x=416` to `x=442`.

### 6.2 Resolution
1. **Dark Binding Gutter in `InsideFirstPage`**: Added a solid spine-binding gutter (`w-8 sm:w-9 bg-[#0B0F19] z-20`) and transitional crease gradient on the left edge of `InsideFirstPage`, indenting the readable paper text by `pl-9 sm:pl-10`. Any visual gap behind the open cover hinge now exposes the dark hardcover binding instead of white paper.
2. **Elevated Spine in 3D Context**: Added `style={{ transform: "translateZ(3px)" }}` to `BookSpine` across all spine color variants, ensuring the spine physically rests in front of both the cover hinge and the inside page in the shared 3D perspective context.
3. **Pixel Verification**: Verified via Chrome DevTools Protocol pixel scanning across the seam at multiple heights (`y=100` through `y=400`). Zero white or grey pixels remain (`ALL SCAN LINES ARE 100% CLEAN AND DARK`). The front cover swings cleanly open on the right edge, exposing the interior first page and paper block as intended.


