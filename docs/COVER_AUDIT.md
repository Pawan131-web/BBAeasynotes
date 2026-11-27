# BBA Easy Notes — Generated Cover Image Audit (COVER_AUDIT)

**Audit Date:** November 2026  
**Task:** BC2 Cover Modernization — Transition to Code-Drawn Emblem Covers  
**Status:** COMPLETE — ALL RASTER STOCK & SCREENSHOT ASSETS DEPRECATED FOR GENERATED COVERS  
**Scope:** Complete inventory of every image asset currently used or previously referenced by generated covers in `src/constants/bookCoversData.js`, documenting the exact reason it must not be used on generated covers.

---

## 1. Executive Summary & Rationale

Under **Task BC2** and `DESIGN_FREEZE.md`, the platform replaces all raster-based generated book covers with **ORIGINAL emblem covers drawn in code (`EmblemCover`)**.

### Why Generated Covers Must Stop Using All Photos and Screenshots:
1. **Baked-in Text & Numbers:** Many stock photos and dashboard screenshots contain embedded English words, ticker codes (`BTCUSD`), currency symbols, chart axes, and form headers that clash with the code-rendered title typography.
2. **Real People & Faces:** Stock photography containing recognizable human faces, student models, or real hands conflicts with the editorial academic aesthetic and violates the anonymity standard.
3. **Franchises & Trademarks:** Images featuring commercial characters, book franchise designs (e.g. Penguin Classics "The Idiot", Sherlock Holmes silhouettes), or payment trademarks (Visa, Mastercard) introduce copyright risks and an unprofessional appearance.
4. **Inconsistent Styles & Clutter:** Varying lighting directions, inconsistent resolutions, and busy background details cause titles to overlap cluttered pictures and reduce contrast.

### Preservation of Original Bespoke Covers:
The owner's hand-designed original covers:
1. **Principles of Management (`OriginalPOMCover`)** — `/subjects/pom.jpg`
2. **Financial Accounting (`OriginalFACover`)** — `/subjects/fa-double-exposure-v1.jpg`
3. **Marketing Management (`OriginalMMCover`)** — `/subjects/the-idiot.png`
4. **Business Law (`OriginalBLCover`)** — `/subjects/space-noir.png`
5. **E-Commerce & Digital Business (`OriginalEComCover`)** — Custom SVG biometric HUD

**stay exactly as they are** in their original bespoke code. All other subjects previously using stock photos or screenshots now use `EmblemCover` through `src/constants/bookEmblems.js`.

**No files are deleted from the disk;** they are simply **no longer referenced** by generated covers.

---

## 2. Complete Asset Audit Table (All 44 Images Previously Referenced)

Every image referenced across `bookCoversData.js` is audited below with the specific reason it must not be used for generated covers:

| # | Asset Path | Previously Assigned Subject(s) | Primary Reason Prohibited on Generated Covers | Detailed Audit Notes |
|---|---|---|---|---|
| 1 | `/subjects/bc.jpg` | Business Communication | Inconsistent Stock Style / Clutter | Busy desktop stock photo with computer, coffee cup, and stationery; busy clutter conflicts with title zone. |
| 2 | `/subjects/bl-editorial-cover.jpg` | Business Law (Fallback) | Baked-in Text | Contains baked-in English lettering `"BUSINESS LAW"` and `"BBA ACADEMIC SERIES"`, creating duplicate text. |
| 3 | `/subjects/bl.jpg` | Business Law (Legacy) | Inconsistent Stock Style | Low-contrast stock photo of courthouse columns with washed-out grading and compression noise. |
| 4 | `/subjects/cma.jpg` | Cost & Management Accounting | Baked-in Numbers & Text | Desktop calculator displaying numeric digits alongside printed accounting ledger sheets with visible numbers. |
| 5 | `/subjects/digital-shopping.jpg` | E-Commerce Elective | Baked-in UI Text & Numbers | Commercial shopping cart UI displaying product titles, price tags, and `"BUY NOW"` button text. |
| 6 | `/subjects/digital-tech.jpg` | IT and Applications | Baked-in Binary Numbers | Neon circuit vector graphic filled with baked-in binary number strings (`01010101`) and data numbers. |
| 7 | `/subjects/ecom-card-pay.jpg` | E-Commerce Variants | Baked-in Trademarks & Text | Point-of-sale card reader displaying `"INSERT CARD"` prompt, credit card numbers, and Visa/Mastercard logos. |
| 8 | `/subjects/ecom-cover-v1.jpg` | E-Commerce Legacy | Baked-in Typography | Pre-rendered cover artwork with heavy baked-in title lettering `"E-COMMERCE"`. |
| 9 | `/subjects/ecom-dollar-tech.jpg` | E-Commerce Variants | Baked-in Ticker Text & Prices | Financial trading dashboard containing baked-in text `"BTCUSD"`, numeric prices, and currency symbols. |
| 10 | `/subjects/ecom-hand-phone.jpg` | E-Commerce Variants | Real Person / Commercial UI | Identifiable human hands holding a smartphone displaying commercial mobile banking app icons and text. |
| 11 | `/subjects/ent.jpg` | Entrepreneurship | Inconsistent Stock Style | Stock desk photograph with laptop, potted succulent, and paper notepad; generic corporate stock aesthetic. |
| 12 | `/subjects/fa-cover.jpg` | Financial Accounting Legacy | Baked-in Typography | Graphic asset with baked-in title typography `"FINANCIAL ACCOUNTING"`. |
| 13 | `/subjects/fa-double-exposure-v1.jpg` | Financial Accounting (Original) | Bespoke Original Asset | Reserved exclusively for the owner's hand-designed `OriginalFACover`. Must not be reused on generated covers. |
| 14 | `/subjects/fm.jpg` | Fundamentals of Finance | Baked-in Dashboard Numbers | Stock exchange electronic monitor crowded with numeric percentage changes and stock prices. |
| 15 | `/subjects/hrm.jpg` | Human Resource Management | Real People / Stock Models | Recognizable corporate business meeting with identifiable models seated around a glass table. |
| 16 | `/subjects/inv.jpg` | Investment Analysis | Baked-in Numbers & Axis Labels | Financial candlestick chart containing numerical axis values, currency figures, and coordinate grid numbers. |
| 17 | `/subjects/ir.jpg` | Industrial Relations | Real People / Inconsistent Style | Industrial manufacturing plant with recognizable factory workers in reflective safety vests. |
| 18 | `/subjects/macro-eye-1.jpg` | Macro Economics | Inconsistent Photographic Style | Macro photograph of a human eye; biological aesthetic unrelated to macroeconomics; iris reflections clash with title. |
| 19 | `/subjects/macro-eye-2.jpg` | Contemporary Macro Issues | Inconsistent Photographic Style | Second human eye macro variant; complex radial fibers create high-frequency noise behind typography. |
| 20 | `/subjects/macro-eye-3.jpg` | Business Mathematics II | Inconsistent Photographic Style | Third macro eye variant; dark central pupil creates an erratic dark hotspot directly behind centered titles. |
| 21 | `/subjects/math-calculus.jpg` | Business Mathematics I | Baked-in Handwriting & Formulas | Slate chalkboard filled with handwritten calculus equations, Greek integral symbols ($\int$), and algebraic numbers. |
| 22 | `/subjects/micro.jpg` | Micro Economics | Inconsistent Resolution & Style | Grainy low-resolution chart graphic with washed-out color grading. |
| 23 | `/subjects/mis.jpg` | Database Management / BIS | Baked-in Hardware Labels | Data center server room with legible server rack numbers, hardware manufacturer labels, and indicator lights. |
| 24 | `/subjects/mm-billboard.jpg` | Marketing Management | Baked-in Advertising & Logos | Times Square urban photograph packed with commercial advertising billboards, brand slogans, and corporate logos. |
| 25 | `/subjects/mm-cand-1.jpg` | Marketing Variants | Baked-in Commercial Signage | Night street scene with illuminated neon storefront signs in Japanese and English script. |
| 26 | `/subjects/mm-cand-3.jpg` | Marketing Variants | Inconsistent Stock Style | High-saturation urban nightlife photograph with glaring light streaks. |
| 27 | `/subjects/mm-dark-v1.jpg` | Marketing Domain Fallback | High Visual Noise | Dark urban street photo with complex architectural reflections and neon light clutter. |
| 28 | `/subjects/mm-shibuya-vert.jpg` | Marketing Variants | Real People & Commercial Brands | Crowded Shibuya pedestrian crossing packed with recognizable faces and massive corporate billboards. |
| 29 | `/subjects/mm-ts-aerial.jpg` | Marketing Variants | Baked-in Brand Names | Aerial high-angle photograph of Times Square packed with commercial brand trademarks. |
| 30 | `/subjects/mm-ts-neon.jpg` | Marketing Variants | Baked-in Slogans & Letters | Close-up of neon cursive letters spelling out commercial entertainment venue advertisements. |
| 31 | `/subjects/mm-ts-street.jpg` | Leadership Seminar | Real Pedestrians & Storefronts | Street-level perspective with walking pedestrians, storefront logos, and street lamps. |
| 32 | `/subjects/modern-catalog.png` | Retail Marketing | Baked-in Layout Text & Barcode | Commercial magazine catalog spread with visible paragraph placeholder text, headers, and retail barcodes. |
| 33 | `/subjects/ob.jpg` | Organizational Behavior | Real People (Hands) | Group of human hands stacked in a team circle; skin tones and casual sleeves disrupt the dark noir aesthetic. |
| 34 | `/subjects/pom.jpg` | Principles of Management (Original) | Bespoke Original Asset | Reserved exclusively for the owner's hand-designed `OriginalPOMCover`. Must not be used as generic fallback. |
| 35 | `/subjects/puffs-of-sand.png` | Management Reference | Source Art for Original POM | Unedited original asset for POM; must not be recycled across generated covers. |
| 36 | `/subjects/rainlit-umbrella.png` | General Business Reference | Real Person / Unrelated Mood | Street photograph of a person holding an umbrella in rain; melancholy aesthetic unsuited to business curriculum. |
| 37 | `/subjects/scm.jpg` | Supply Chain Management | Baked-in Corporate Trademarks | Container ship and shipping yard with prominent shipping line logos ("MAERSK", "EVERGREEN") on shipping containers. |
| 38 | `/subjects/sherlock.png` | Business Law Test | Fictional Commercial Franchise | Silhouette of Sherlock Holmes with deerstalker cap and pipe; commercial franchise character violating strict prohibitions. |
| 39 | `/subjects/sm.jpg` | Strategic Management | Inconsistent Stock Style | Close-up of wooden chess pieces with shallow depth-of-field, creating blurry background that conflicts with overlay text. |
| 40 | `/subjects/space-noir.png` | Business Law (Original) | Bespoke Original Asset | Olivia Wilson *"Space"* graphic reserved exclusively for the owner's hand-designed `OriginalBLCover`. |
| 41 | `/subjects/stats.jpg` | Business Statistics | Baked-in Chart Numbers & Axes | 3D bar chart rendering with baked-in percentage markers ($0\% - 100\%$) and numerical axis values. |
| 42 | `/subjects/tax.jpg` | Taxation and Auditing | Baked-in Official Form Text | Photograph of US IRS Form 1040 tax document with legible official government form headers and line item numbers. |
| 43 | `/subjects/tech-portrait.jpg` | Business Communication | Real Person's Face | Close-up photographic portrait of an identifiable woman's face with neon sidelighting. |
| 44 | `/subjects/the-idiot.png` | Marketing (Original) | Fictional / Literary Franchise | Penguin Classics cover artwork for Fyodor Dostoevsky's *"The Idiot"*; reserved exclusively for `OriginalMMCover`. |

---

## 3. Policy & Architecture Under Task BC2

1. **Complete Deprecation:** All 44 raster images listed above are completely unlinked from generated covers in the codebase.
2. **Replacement with EmblemCover:** Every generated cover is powered by `EmblemCover`, featuring:
   - A near-black `#070B14` canvas with subtle SVG turbulence film grain.
   - An accent glow and soft haze.
   - Deterministic, seeded random particles keyed on the book's canonical slug (zero hydration mismatch).
   - An inline SVG emblem positioned strictly in the middle zone (40–55% cover height).
   - Full container-query typography scaling (`cqw`) with non-breaking words (`word-break: normal`, `hyphens: none`, `text-wrap: balance`).
   - Symmetrical accent hairline and 4-point gold star ornament (`— ❖ —`).
   - Book anatomy effects: left spine groove shadow, left hinge highlight, right page-edge stack, and soft diagonal gloss sheen.
3. **Cover URL Decoupling:** `item.coverImageUrl` from API payloads is ignored for generated covers for now, ensuring zero unvetted photos or screenshots appear on student cards.
4. **Preservation of Original Bespoke Covers:** The owner's 4 hand-designed bespoke covers remain 100% untouched.
