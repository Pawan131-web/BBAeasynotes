# BBA Easy Notes — Book Cover Templates Specification (COVER_TEMPLATES)

**Document Date:** November 2026  
**Scope:** Exhaustive specification and architectural deconstruction of the owner's five original hand-crafted book covers from commit `bde75d2` (`OriginalCovers.js`) designated as Templates **T1** through **T5**, plus the conceptual specification for the official brand fallback template **T6**.

---

## 1. Template T1 — Warm Cinematic Literary Cover

### 1.1 Provenance & Original Design
- **Original Book:** Principles of Management (`pom` / `tu-foundation-of-business-management`)
- **Reference Archive:** Inspired by Ben Swanepoel's desert safari photography (*"Puffs of Sand in the Desert"*).
- **Core Aesthetic:** Warm, contemplative, editorial literary atmosphere. Deep sepia, obsidian, and amber ambient lighting evoking classical leadership and foundational organizational wisdom.

### 1.2 Layout Zones
- **Top Zone:** Compact header row positioned at `pt-4 sm:pt-4.5 px-3.5 text-center` (relative z-10). Houses the spaced uppercase semester tag and the academic series label.
- **Middle Zone:** Full-bleed photographic field (`object-cover object-center`), illuminated by a warm central radial glow, kept free of typography so the pictorial focal point breathes.
- **Bottom Zone:** Anchored title and description block at `p-4 sm:p-4.5 pb-4 sm:pb-4.5` (relative z-10). Houses the flowing cursive title prefix, the heavyweight italic serif title root, and an italicized two-line course overview paragraph.

### 1.3 Exact Typography
- **Top Header Line 1 (Semester):**
  - Font: `font-['Cormorant_Garamond',serif]`
  - Sizing & Weight: `text-[11px] sm:text-xs font-semibold`
  - Color & Shadow: `text-white/95 uppercase tracking-[0.35em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`
  - Text Pattern: `"S E M E S T E R   1"`
- **Top Header Line 2 (Series):**
  - Font: Default sans-serif
  - Sizing & Weight: `text-[8.5px] sm:text-[9px] font-bold`
  - Color & Tracking: `text-amber-300/80 uppercase tracking-[0.25em] mt-0.5`
  - Text Pattern: `"BBA Academic Series"`
- **Title Line 1 (Script Lead-In Prefix):**
  - Font: `font-['Alex_Brush',cursive]`
  - Sizing & Weight: `text-3xl sm:text-[36px] font-normal`
  - Color & Shadow: `text-white tracking-wide drop-shadow-[0_3px_12px_rgba(0,0,0,0.9)] -mb-1 group-hover:text-amber-100 transition-colors`
  - Text Pattern: `"Principles of"`
- **Title Line 2 (Root Subject Title):**
  - Font: `font-['Playfair_Display',serif]`
  - Sizing & Weight: `italic font-black text-xl sm:text-[23px]`
  - Color & Shadow: `text-[#FDE68A] tracking-tight drop-shadow-[0_4px_16px_rgba(245,184,46,0.35)]`
  - Text Pattern: `"Management"`
- **Bottom Subtitle Paragraph:**
  - Font: `font-['Cormorant_Garamond',serif]`
  - Sizing & Weight: `italic text-[11px] sm:text-[11.5px] text-white/90 leading-snug`
  - Spacing & Clamp: `mt-1.5 line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]`
  - Text Pattern: `"Introduction to management theories, leadership frameworks & organization structure."`

### 1.4 Label Texts & Hardcoded Elements
- **Hardcoded Words:** `"S E M E S T E R   1"`, `"BBA Academic Series"`, `"Principles of"`, `"Management"`, and the specific course summary paragraph.
- **Dynamic Data Requirements:**
  - `semester`: Formatted as `"S E M E S T E R   {N}"`.
  - `title`: Needs intelligent tokenization into cursive script lead-in (e.g., "Fundamentals of", "Introduction to", "Essentials of") and heavy italic serif root noun. When no natural lead-in exists, the entire title renders in Playfair Display italic.
  - `tagline`: Dynamic syllabus summary (1–2 sentences, clamped to 2 lines).
  - `authorLine`: Defaults to `"BBA Academic Series"`.

### 1.5 Ornaments & Atmospheric Details
- **Radial Ambient Glow:** Center atmospheric amber aura (`rgba(245,184,46,0.2) 0%, rgba(14,24,54,0.65) 55%, rgba(5,9,20,0.95) 100%`).
- **No geometric rules or SVG icons:** The visual elegance relies entirely on classical serif typography, delicate cursive script, and rich chiaroscuro depth.

### 1.6 Image Placement & Treatment
- `<Image src="/subjects/pom.jpg" alt="..." fill className="object-cover object-center group-hover:scale-106 transition-transform duration-700 ease-out" priority />`
- **Lighting & Scrim Overlays:**
  - Radial center amber wash: `absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(245,184,46,0.2)_0%,rgba(14,24,54,0.65)_55%,rgba(5,9,20,0.95)_100%)] pointer-events-none`
  - Top shadow scrim: `absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/50 to-transparent pointer-events-none`
  - Bottom shadow scrim: `absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none`
  - Left spine groove shadow: `absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20`

### 1.7 Book Shell Details
- Standard charcoal book spine (`BookSpine`), dark backing (`BookBacking`), `InsideFirstPage` (with `showSemester={false}`), and `ComingSoonCornerBadge` when `isComingSoon = true`.
- Hinge container: `absolute top-0 bottom-0 left-[13px] sm:left-[15px] right-[6px] bg-slate-950 border-y border-slate-800/90 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]`

### 1.8 Failure Modes on Long Titles
- `Alex Brush` cursive script at `text-3xl` (36px) has massive horizontal bounding boxes. On subjects with long prefixes (e.g. "Seminar in Leadership and Organizational Behavior"), it violently overflows the book margins.
- Rigid vertical layout (`-mb-1`, `mt-1.5`) collides with the 2-line subtitle paragraph when the title wraps onto 3 or 4 lines, causing text to push past the 48-height scrim into the central artwork.

### 1.9 Image Requirements
- **Aspect Ratio:** Portrait 2:3 ($800 \times 1200$ px).
- **Safe Zones:** Main focal subject strictly in the upper two thirds (vertical 20% to 65%).
- **Calm / Dark Zones:** Lower 35% must be pure deep shadow, dark vignette, or calm terrain with no fine details to support 3 to 4 lines of cursive and serif typography. Upper 15% must stay dark for the semester header.
- **Tone:** Cinematic editorial photograph, moody natural light (golden hour, warm amber, soft morning fog), shallow depth of field, anonymous silhouettes/backs/hands only (no faces), zero text.

---

## 2. Template T2 — Double-Exposure Chrome Silhouette

### 2.1 Provenance & Original Design
- **Original Book:** Financial Accounting (`fa` / `tu-financial-accounting`)
- **Reference Archive:** Inspired directly by Darrin Collins's *"Native Invisibility"* (`book designs/image.png`).
- **Core Aesthetic:** Sleek, high-contrast, modern architectural and metallic noir. A generic human head or figure silhouette rendered as a window into financial landscapes, topped with beveled chrome lettering and an anamorphic lens flare.

### 2.2 Layout Zones
- **Top Zone:** Clean modern header at `pt-4 sm:pt-4.5 px-3.5 text-center` (relative z-10). Minimalist sans-serif uppercase semester and series labels.
- **Middle Zone:** Double-exposure silhouette in high contrast against deep obsidian black. The silhouette occupies the upper two-thirds, glowing from within with warm amber/golden internal light.
- **Bottom Zone:** Centered chrome SVG title block at `px-3 pb-5 sm:pb-6 flex flex-col items-center justify-center w-full` (relative z-10). Houses auto-scaling beveled chrome text split into two stacked lines separated by a horizontal anamorphic lens flare line with a central light dot.

### 2.3 Exact Typography
- **Top Header Line 1 (Semester):**
  - Font: Modern bold sans-serif (`font-sans`)
  - Sizing & Weight: `text-[11px] sm:text-xs font-bold`
  - Color & Tracking: `text-white/95 uppercase tracking-[0.4em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`
  - Text Pattern: `"S E M E S T E R   2"`
- **Top Header Line 2 (Series):**
  - Font: Default bold sans-serif
  - Sizing & Weight: `text-[8.5px] sm:text-[9px] font-bold`
  - Color & Tracking: `text-amber-300/80 uppercase tracking-[0.25em] mt-0.5`
  - Text Pattern: `"BBA Academic Series"`
- **SVG Chrome Title (Embedded Vector Typography):**
  - Container: `<svg viewBox="0 0 320 110" className="w-full max-w-[225px] mx-auto select-none overflow-visible drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">`
  - Gradient Fill (`#faLuminousChrome`):
    - Stop 0%: `#FFFFFF`
    - Stop 55%: `#FFFFFF`
    - Stop 80%: `#F1F5F9`
    - Stop 100%: `#CBD5E1`
  - Line 1 (`FINANCIAL`):
    - Coordinates: `x="160" y="42" textAnchor="middle"`
    - Font: `fontFamily="'Bebas Neue', Impact, 'Arial Black', sans-serif"`
    - Sizing & Weight: `fontSize="42" fontWeight="900" letterSpacing="2.5"`
    - Stroke: `stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.8"`
  - Line 2 (`ACCOUNTING`):
    - Coordinates: `x="160" y="96" textAnchor="middle"`
    - Font: `fontFamily="'Bebas Neue', Impact, 'Arial Black', sans-serif"`
    - Sizing & Weight: `fontSize="44" fontWeight="900" letterSpacing="1.8"`
    - Stroke: `stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.8"`

### 2.4 Label Texts & Hardcoded Elements
- **Hardcoded Words:** `"S E M E S T E R   2"`, `"BBA Academic Series"`, SVG coordinates and hardcoded strings for `"FINANCIAL"` and `"ACCOUNTING"`.
- **Dynamic Data Requirements:**
  - `semester`: Formatted as `"S E M E S T E R   {N}"`.
  - `title`: Uppercase string that must dynamically scale font size, letter spacing, and line breaks within the SVG container or equivalent CSS chrome gradient element.
  - `authorLine`: Defaults to `"BBA Academic Series"`.

### 2.5 Ornaments & Atmospheric Details
- **Anamorphic Lens Flare Divider:**
  - Line: `<line x1="15" y1="51" x2="305" y2="51" stroke="url(#faFlareGrad)" strokeWidth="2" strokeLinecap="round" />`
  - Flare Gradient (`#faFlareGrad`): Transparent -> White (opacity 0.3) -> Solid White (opacity 1.0) -> White (opacity 0.3) -> Transparent.
  - Center Star/Dot: `<circle cx="160" cy="51" r="4" fill="#FFFFFF" filter="drop-shadow(0 0 6px #FDE68A)" />`

### 2.6 Image Placement & Treatment
- `<Image src="/subjects/fa-double-exposure-v1.jpg" alt="..." fill className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out" priority />`
- **Lighting & Scrim Overlays:**
  - Base multiply overlay: `absolute inset-0 bg-slate-950/35 mix-blend-multiply pointer-events-none`
  - Elliptical center vignette: `absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,30,0.85)_85%)] pointer-events-none`
  - Top shadow scrim: `absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/50 to-transparent pointer-events-none`
  - Bottom shadow scrim: `absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none`
  - Left hinge groove shadow: `absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20`

### 2.7 Book Shell Details
- Dark slate spine (`BookSpine`), dark backing (`BookBacking`), `InsideFirstPage`, and `ComingSoonCornerBadge`.
- Hinge container: Slate-950 base with `border-slate-800/90` and `rounded-r-2xl`.

### 2.8 Failure Modes on Long Titles
- Hardcoded SVG `viewBox="0 0 320 110"` and fixed $(x, y)$ coordinates assume strictly two lines of 8–10 characters each. Long titles (e.g. "Accounting for Financial Analysis" or "Production and Operations Management") clip off both SVG edges or crash into the flare line at `y="51"`.

### 2.9 Image Requirements
- **Aspect Ratio:** Portrait 2:3 ($800 \times 1200$ px).
- **Safe Zones:** Double exposure silhouette strictly in the upper two thirds (vertical 15% to 65%), horizontally centered.
- **Calm / Dark Zones:** The background outside the silhouette must be solid pitch black or deep navy (`#020617`). Lower 35% must be completely black to host the chrome typography and flare line.
- **Tone:** Double exposure artwork, a generic side-profile silhouette filled with conceptual scenery, warm golden internal lighting, clean black background, high contrast, no likeness of real individuals, no text.

---

## 3. Template T3 — Classic Editorial Noir with Star Flourish

### 3.1 Provenance & Original Design
- **Original Book:** Marketing Management (`mm` / `tu-fundamentals-of-marketing`)
- **Reference Archive:** Inspired directly by the iconic Penguin Classics cover of Fyodor Dostoevsky's *"The Idiot"* (`book designs/image copy.png`).
- **Core Aesthetic:** Grand Roman classical noir. Deep nocturnal metropolis, rain-slicked city streets, moody neon reflections, accompanied by a philosopher/theorist quotation and monumental serif typography flanked by a gold diamond star.

### 3.2 Layout Zones
- **Top Zone:** Asymmetrical header row at `pt-3.5 sm:pt-4 px-3 sm:px-3.5 flex items-start justify-between gap-2` (relative z-10).
  - Left Column: Academic quote in italic serif and small caps attribution.
  - Right Column: Uppercase Roman semester tag and series label.
- **Middle Zone:** Atmospheric nocturnal cityscape, dramatic urban street lights or architectural vistas.
- **Bottom Zone:** Centered grand Roman serif title block at `px-3.5 pb-4 sm:pb-5 flex flex-col items-center text-center select-none` (relative z-10). Stacked two-tier uppercase title, classical diamond-star flourish (`— ❖ —`), BBA academic curriculum badge, and edition year.

### 3.3 Exact Typography
- **Top-Left Literary Quote:**
  - Font: `font-['Cormorant_Garamond',serif] italic`
  - Sizing & Weight: `text-[10px] sm:text-[10.5px] leading-[1.15] text-slate-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`
  - Attribution Font: `font-['Cinzel',serif] text-[7.5px] sm:text-[8px] font-bold text-amber-300/85 tracking-[0.2em] uppercase mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`
  - Text Pattern: `"“The aim of marketing is to know the customer.” — Peter Drucker"`
- **Top-Right Semester Tag:**
  - Font: `font-['Cinzel',serif] text-[10px] sm:text-[11px] font-black text-white/95 tracking-[0.25em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`
  - Sub-label: `font-['Cinzel',serif] text-[8px] sm:text-[8.5px] font-bold text-amber-300/80 tracking-[0.2em] uppercase mt-0.5`
  - Text Pattern: `"SEMESTER 3 / BBA Series"`
- **Title Line 1 (Primary Uppercase Heading):**
  - Font: `font-['Cinzel',serif]`
  - Sizing & Weight: `text-[23px] sm:text-[26px] leading-[0.95] font-black tracking-[0.2em] uppercase text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] group-hover:text-amber-100 transition-colors`
  - Text Pattern: `"MARKETING"`
- **Title Line 2 (Secondary Uppercase Heading):**
  - Font: `font-['Cinzel',serif]`
  - Sizing & Weight: `text-[17px] sm:text-[19px] leading-[1] font-bold tracking-[0.24em] uppercase text-slate-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mt-1 group-hover:text-white transition-colors`
  - Text Pattern: `"MANAGEMENT"`
- **Bottom Metadata Labels:**
  - Label 1: `font-['Cinzel',serif] text-[8.5px] sm:text-[9px] font-bold text-amber-300/85 tracking-[0.28em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]` ("BBA ACADEMIC CURRICULUM")
  - Label 2: `font-['Cinzel',serif] text-[7.5px] sm:text-[8px] font-semibold text-slate-400 tracking-[0.35em] uppercase mt-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]` ("2 0 2 6   E D I T I O N")

### 3.4 Label Texts & Hardcoded Elements
- **Hardcoded Words:** `"The aim of marketing is to know the customer."`, `"Peter Drucker"`, `"SEMESTER 3"`, `"BBA Series"`, `"MARKETING"`, `"MANAGEMENT"`, `"BBA ACADEMIC CURRICULUM"`, `"2 0 2 6   E D I T I O N"`.
- **Dynamic Data Requirements:**
  - `quote` & `attribution`: Core conceptual principle for the academic domain.
  - `semester`: Formatted as `"SEMESTER {N}"`.
  - `title`: Balanced Roman uppercase heading.
  - `editionYear`: Formatted as `"2 0 2 6   E D I T I O N"`.

### 3.5 Ornaments & Atmospheric Details
- **Classical Diamond Star Flourish (`— ❖ —`):**
  - Amber left rule: `<span className="w-7 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-amber-300" />`
  - 4-Point Star SVG: `<svg viewBox="0 0 24 24" className="w-3 h-3 text-amber-300 fill-current drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]"><path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z" /></svg>`
  - Amber right rule: `<span className="w-7 h-[1px] bg-gradient-to-l from-transparent via-amber-400/60 to-amber-300" />`

### 3.6 Image Placement & Treatment
- `<Image src="/subjects/mm-dark-v1.jpg" alt="..." fill className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out" priority />`
- **Lighting & Scrim Overlays:**
  - Base multiply overlay: `absolute inset-0 bg-slate-950/25 mix-blend-multiply pointer-events-none`
  - Elliptical center vignette: `absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,30,0.85)_85%)] pointer-events-none`
  - Top shadow scrim: `absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/55 to-transparent pointer-events-none`
  - Bottom deep shadow scrim: `absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none`
  - Left hinge groove shadow: `absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20`

### 3.7 Book Shell Details
- Standard dark spine (`BookSpine`), dark backing (`BookBacking`), `InsideFirstPage`, and `ComingSoonCornerBadge`.
- Hinge container: Slate-950 base with `border-slate-800/90` and `rounded-r-2xl`.

### 3.8 Failure Modes on Long Titles
- `Cinzel` uppercase with wide tracking (`0.2em` to `0.24em`) is very wide. Stacking two lines of title, the star divider, and two lines of bottom metadata causes the title block to expand upward past the `h-52` scrim, obscuring the central artwork and colliding with the top-left quote.

### 3.9 Image Requirements
- **Aspect Ratio:** Portrait 2:3 ($800 \times 1200$ px).
- **Safe Zones:** Middle vertical zone (25% to 60%) contains the architectural or lighting subject.
- **Calm / Dark Zones:** Top-left corner (first 135px width, 20% height) must be dark shadow for the quote. Lower 40% (h-52 area) must be deep shadow or dark wet reflections for the multi-tiered Roman typography.
- **Tone:** Cinematic night photograph, vivid reflections (wet asphalt, rain droplets, neon ambient glow), deep nocturnal blues and magentas, no legible commercial signs or brand logos, no text.

---

## 4. Template T4 — Monumental Roman Editorial

### 4.1 Provenance & Original Design
- **Original Book:** Business Law (`bl` / `tu-legal-environment-for-business-in-nepal`)
- **Reference Archive:** Inspired directly by Olivia Wilson's *"Space"* (`book designs/image copy 2.png`).
- **Core Aesthetic:** Pure obsidian-black spine, monumental bone-white Roman serif title anchored at the UPPER third, Lady Justice / classical sculpture in chiaroscuro lighting, and electric cyan modern badge accents.

### 4.2 Layout Zones
- **Top Zone:** Massive monumental Roman title anchored in the UPPER third at `pt-4.5 sm:pt-5 px-3.5 text-center select-none` (relative z-20). Stacked two-tier Cinzel title, small-caps author line, and amber curriculum category label.
- **Middle Zone:** Chiaroscuro sculptural or atmospheric prop subject occupying the lower two thirds, emerging from pure black shadows.
- **Bottom Zone:** Minimalist horizontal baseline bar at `pb-3 px-4 select-none flex items-end justify-between` (relative z-20). Left: legal/academic framework label and year. Right: high-tech rounded cyan semester badge pill.

### 4.3 Exact Typography
- **Title Line 1 (Upper Monumental Line):**
  - Font: `font-['Cinzel',serif]`
  - Sizing & Weight: `text-[25px] sm:text-[28px] font-black tracking-[0.24em] uppercase text-white leading-[0.95]`
  - Shadows: `drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] group-hover:text-cyan-100 transition-colors`
  - Text Pattern: `"BUSINESS"`
- **Title Line 2 (Lower Monumental Line):**
  - Font: `font-['Cinzel',serif]`
  - Sizing & Weight: `text-[27px] sm:text-[30px] font-black tracking-[0.38em] uppercase text-white leading-[0.95] mt-1`
  - Shadows: `drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] group-hover:text-cyan-100 transition-colors`
  - Text Pattern: `"LAW"`
- **Top Sub-labels:**
  - Author Line: `font-['Cinzel',serif] text-[8.5px] sm:text-[9px] font-semibold text-slate-300 tracking-[0.32em] uppercase block mt-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]` ("BY BBA ACADEMIC SERIES")
  - Course Subtitle: `font-sans text-[7.5px] sm:text-[8px] font-bold text-amber-300/80 tracking-[0.25em] uppercase block mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]` ("SEMESTER 2 • CORPORATE & CONTRACT LAW")
- **Bottom Left Metadata:**
  - Font: `font-['Cinzel',serif] text-[8px] sm:text-[8.5px] font-semibold text-slate-400 tracking-[0.25em] uppercase block leading-none`
  - Text Pattern: `"LEGAL FRAMEWORKS • 2026"`
- **Bottom Right Semester Pill:**
  - Font: `font-mono text-[8px] sm:text-[8.5px] font-bold text-cyan-300/90 tracking-[0.15em]`
  - Badge Container: `bg-cyan-950/60 border border-cyan-800/50 px-1.5 py-0.5 rounded`
  - Text Pattern: `"SEM 2"`

### 4.4 Label Texts & Hardcoded Elements
- **Hardcoded Words:** `"BUSINESS"`, `"LAW"`, `"BY BBA ACADEMIC SERIES"`, `"SEMESTER 2 • CORPORATE & CONTRACT LAW"`, `"LEGAL FRAMEWORKS • 2026"`, `"SEM 2"`.
- **Dynamic Data Requirements:**
  - `title`: Top-anchored uppercase title.
  - `semester`: Formatted for subtitle and badge (`"SEM {N}"`).
  - `domain` / `category`: Dynamic domain tag (e.g., "FINANCIAL LAW", "MACROECONOMIC THEORY").
  - `authorLine`: Defaults to `"BY BBA ACADEMIC SERIES"`.

### 4.5 Ornaments & Atmospheric Details
- **Pure Obsidian Shell:** Black spine (`spineColor="black"`) and pitch-black inner backing (`border-neutral-900`).
- **Cyan Cyber Accent Pill:** Minimalist glowing cyan badge container in the lower-right corner.

### 4.6 Image Placement & Treatment
- `<Image src="/subjects/bl-editorial-cover.jpg" alt="..." fill className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out" priority />`
- **Lighting & Scrim Overlays:**
  - Pure black background: `bg-black`
  - Deep top black gradient: `absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black via-black/90 to-transparent pointer-events-none z-10`
  - Left spine groove shadow: `absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/80 to-transparent pointer-events-none z-20`

### 4.7 Book Shell Details
- Obsidian black spine (`BookSpine spineColor="black"`), obsidian backing (`BookBacking spineColor="black"`), `InsideFirstPage`, and `ComingSoonCornerBadge`.
- Hinge container: `bg-black border-y border-neutral-900 rounded-r-2xl shadow-[-2px_0_6px_rgba(0,0,0,0.4),5px_6px_20px_rgba(0,0,0,0.45)]`

### 4.8 Failure Modes on Long Titles
- `Cinzel` uppercase at 28px–30px with extreme tracking (`0.38em`) cannot accommodate titles exceeding 12–14 characters per line. Long titles (e.g. "Seminar on Contemporary Issues of Macro Economics") create 4 lines of heavy text that bleed downward past `h-36` (144px), directly clashing with the focal object in the middle of the cover.

### 4.9 Image Requirements
- **Aspect Ratio:** Portrait 2:3 ($800 \times 1200$ px).
- **Safe Zones:** Main focal object (sculpture, scale, symbol) positioned strictly in the lower two thirds (vertical 40% to 90%).
- **Calm / Dark Zones:** The upper third (top 35% to 40%) must be completely dark and empty black negative space to ensure contrast for the upper Roman title and metadata block.
- **Tone:** Dark dramatic still-life photograph, chiaroscuro lighting, single warm directional key light, deep black background, no text.

---

## 5. Template T5 — High-Tech Cyber HUD

### 5.1 Provenance & Original Design
- **Original Book:** E-Commerce & Digital Business (`e-com` / `tu-e-commerce`)
- **Reference Archive:** Inspired directly by *"Rise of the Cyborgs"* (`book designs/image copy 3.png`).
- **Core Aesthetic:** Electric Cadmium Yellow (`#FACC15`), amber spine, futuristic vector biometric HUD reticle, technical telemetry data chips, and bold black typography.

### 5.2 Layout Zones
- **Top Zone:** High-impact bold black sans-serif uppercase title block at `pt-4 sm:pt-4.5 px-3.5 select-none` (relative z-20). Stacked two-tier bold title and digital curriculum tag.
- **Middle Zone:** Full-bleed concentric biometric vector SVG HUD reticle and crosshairs centered over a close-up macro artwork.
- **Bottom Zone:** Asymmetrical digital metadata bar at `pb-3.5 px-4 select-none flex items-end justify-between` (relative z-20). Left: series brand and technological domain chips. Right: semi-transparent black semester badge pill.

### 5.3 Exact Typography
- **Top Title Line 1 (Primary Digital Heading):**
  - Font: Ultra-heavy bold sans-serif (`font-sans font-black`)
  - Sizing & Weight: `text-[23px] sm:text-[26px] tracking-[0.04em] uppercase leading-[0.88]`
  - Color & Shadow: `text-black drop-shadow-[0_1px_2px_rgba(255,255,255,0.4)]`
  - Text Pattern: `"E-COMMERCE"`
- **Top Title Line 2 (Secondary Digital Heading):**
  - Font: `font-sans font-black`
  - Sizing & Weight: `text-[17px] sm:text-[20px] tracking-[0.06em] uppercase text-black mt-0.5`
  - Text Pattern: `"& DIGITAL BUSINESS"`
- **Top Sub-label:**
  - Font: `font-sans font-black text-[8px] sm:text-[8.5px] tracking-[0.18em] uppercase text-black mt-1`
  - Text Pattern: `"BBA DIGITAL CURRICULUM • SEMESTER 7"`
- **Bottom Left Metadata:**
  - Line 1: `font-sans text-[11px] sm:text-[12px] font-bold text-black tracking-[0.05em] block leading-none` ("BBA Academic Series")
  - Line 2: `font-mono text-[7.5px] sm:text-[8px] font-semibold text-black/75 tracking-[0.2em] uppercase block mt-0.5` ("Omnichannel • Fintech • 2026")
- **Bottom Right Semester Pill:**
  - Font: `font-mono text-[8.5px] sm:text-[9px] font-black text-black tracking-[0.15em]`
  - Badge Container: `bg-black/10 px-1.5 py-0.5 rounded`
  - Text Pattern: `"SEM 7"`

### 5.4 Label Texts & Hardcoded Elements
- **Hardcoded Words:** `"E-COMMERCE"`, `"& DIGITAL BUSINESS"`, `"BBA DIGITAL CURRICULUM • SEMESTER 7"`, `"BBA Academic Series"`, `"Omnichannel • Fintech • 2026"`, `"SEM 7"`.
- **Dynamic Data Requirements:**
  - `title`: Heavy bold sans-serif title.
  - `semester`: Formatted as `"SEMESTER {N}"` and `"SEM {N}"`.
  - `domainKeywords`: Dynamic technical chips (e.g. `"Systems • SQL • 2026"`).
  - `authorLine`: Defaults to `"BBA Academic Series"`.

### 5.5 Ornaments & Atmospheric Details
- **Vector Biometric HUD Overlay (SVG):**
  - Container: `<svg viewBox="0 0 340 500" className="absolute inset-0 w-full h-full pointer-events-none z-15 overflow-visible select-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">`
  - Central Reticle: Crosshairs centered at $(230, 258)$ with lengths of 50px.
  - Concentric Rings: Radii $r = 6, 28, 54, 82, 115, 138$ with complex dash arrays (`strokeDasharray="18 10 4 10"`, `strokeDasharray="65 15 15 15"`).
- **Vibrant Shell:** Electric Cadmium Yellow cover background (`bg-[#FACC15]`), amber spine (`spineColor="amber"`), and `border-amber-400/90`.

### 5.6 Image Placement & Treatment
- `<Image src="/subjects/ecom-cover-v1.jpg" alt="..." fill className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out" priority />`
- **Lighting & Scrim Overlays:**
  - Left amber hinge shadow: `absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-amber-700/35 to-transparent pointer-events-none z-20`

### 5.7 Book Shell Details
- Amber spine (`BookSpine spineColor="amber"`), amber backing (`BookBacking spineColor="amber"`), `InsideFirstPage`, and `ComingSoonCornerBadge`.
- Hinge container: `#FACC15` cadmium yellow with `border-amber-400/90` and `rounded-r-2xl`.

### 5.8 Failure Modes on Long Titles
- Ultra-heavy bold sans-serif font at 26px wraps quickly. Long titles with 4–5 words expand downward directly into the upper concentric rings of the SVG HUD reticle (`cy=258`), creating visual clutter and reducing legibility.

### 5.9 Image Requirements
- **Aspect Ratio:** Portrait 2:3 ($800 \times 1200$ px).
- **Safe Zones:** Tight macro close-up of concept object, horizontally centered around $(230, 258)$ so it survives circular HUD reticle framing.
- **Calm / Dark Zones:** Rich saturated color that contrasts with the cadmium yellow flap. Upper 20% must be clean for black typography. Background must remain clean and uncluttered so vector white HUD lines stand out.
- **Tone:** Tight macro close-up of concept object, centered, rich saturated color, simple background, composition that survives a circular crop, no text.

---

## 6. Template T6 — "BBA Easy Notes" Brand Fallback Cover (On-Paper Design)

### 6.1 Purpose & Role in the System
- **Role:** The official brand-standard hardcover fallback cover for the BBA Easy Notes platform.
- **Automatic Fallback Rule:** Triggered dynamically whenever a subject book does not possess an assigned custom artwork, when an image fails to load, or during intake before artwork commissioning. It ensures that every unjacketed book in the library presents an unmistakably premium, institutional academic hardcover face rather than a generic or broken placeholder.

### 6.2 Visual Palette & Materials
- **Base Canvas:** Deep Obsidian Navy (`#0B192C` / `rgb(11, 25, 44)`).
- **Atmospheric Gradient:** Subtle vertical blend transitioning from Midnight Blue (`#1E3E62`) at the top to Deep Obsidian (`#0B192C`) at the base.
- **Brand Accents:** Cadmium Yellow (`#FACC15`) and Golden Amber (`#F59E0B`) foil accents for typography rules and seals.
- **Primary Typography:** Pure Bone White (`#FFFFFF`) with secondary subtitles in Muted Slate (`#94A3B8`).

### 6.3 Logo & Central Graphic Foundation
- **Brand Emblem:** Official white logo asset from `frontend/public/bbaeasynoteslogo-white.png` (or equivalent vector brand mark), sized at approximately 45% container width, centered in the upper-middle zone.
- **Ambient Radial Backlight:** A subtle circular yellow/amber radiant bloom (`radial-gradient(circle, rgba(250,204,21,0.18) 0%, rgba(14,24,54,0.4) 50%, transparent 75%)`) placed directly behind the logo.
- **Subtle Background Pattern:** An intricate, low-opacity geometric diamond grid or isometric micro-lattice rendered via SVG at 4% opacity (`stroke="rgba(255,255,255,0.04)" strokeWidth="0.75"`), symbolizing structured academic curriculum and business analytics.

### 6.4 Book Shell & Physical Anatomy
- **Spine:** Deep navy hardcover spine (`spineColor="navy"` / `#0B192C`) featuring a vertical 1px gold foil highlight along the crease (`border-r border-amber-400/25`).
- **Hinge & Crease:** Standard 3-pixel left shadow (`bg-gradient-to-r from-black/80 to-transparent`).
- **Page Edges:** Classical right-edge page stack sheen illusion (`border-r border-white/10`).
- **Backing & Corners:** Deep slate-950 backing with rounded outer corners (`rounded-r-2xl`).

### 6.5 Layout Zones & Typography Rules
- **Top Header Zone:**
  - Position: `pt-5 px-4 text-center select-none`
  - Semester Label: `font-['Cinzel',serif] text-[11px] sm:text-xs font-bold text-white/90 uppercase tracking-[0.35em]` ("SEMESTER {N}")
  - University Subtitle: `font-sans text-[8px] sm:text-[8.5px] font-bold text-amber-300 tracking-[0.25em] uppercase mt-1` ("TRIBHUVAN UNIVERSITY BBA SERIES")
- **Middle Zone:**
  - Houses the illuminated brand mark and geometric lattice, creating an institutional hallmark.
- **Bottom Title Zone:**
  - Position: `px-4 pb-5 flex flex-col items-center text-center select-none`
  - Title Heading: Classical Roman serif (`Cinzel` or `Playfair Display`), auto-scaling with container query units (`cqw`).
  - Strict Typography Rules:
    - `word-break: normal;`
    - `overflow-wrap: normal;`
    - `hyphens: none;`
    - `text-wrap: balance;`
    - Maximum 3 lines, automatically scaling font size from 24px down to 15px based on title length so no word breaks.
  - Symmetrical Divider: Gold hairline rules flanking the signature 4-point diamond star ornament (`— ❖ —`).
  - Course Code & Credit Hours: `font-mono text-[8.5px] sm:text-[9px] font-semibold text-amber-300/85 tracking-[0.2em] uppercase mt-1.5` ("{COURSE_CODE} • {CREDIT_HOURS} CREDIT HOURS")
  - Official Institutional Seal: `font-['Cinzel',serif] text-[7.5px] sm:text-[8px] font-semibold text-slate-400 tracking-[0.3em] uppercase mt-1` ("BBA EASY NOTES • ACADEMIC CURRICULUM")
