# BBA Easy Notes — Book Cover Design Specification (COVER_SPEC)

**Document Date:** November 2026  
**Scope:** Design specification for BBA Easy Notes 3D hardcover book covers, codifying the owner's original designs from commit `bde75d2` ("Before connecting the API"), the `book designs/` reference archive, and `NotesCard.js` into reproducible rules for programmatic cover rendering.

---

## 1. Design Heritage & Analysis of Original Covers

The visual identity of BBA Easy Notes book covers derives from five bespoke editorial covers developed in commit `bde75d2` and reference assets in `book designs/`:

### 1.1 The Owner's Bespoke Reference Designs
1. **"Principles of Management" (`pom`) — Warm Cinematic Literary Cover (Bottom Title)**
   - *Inspiration:* Warm atmospheric desert safari ("Puffs of Sand in the Desert" by Ben Swanepoel).
   - *Typography:* Flowing romantic script prefix (`Alex Brush`) paired with heavy italic serif (`Playfair Display`), warm gold coloration (`#FDE68A`), and tracking Roman serif (`Cormorant Garamond`).
   - *Layout:* Top semester label with wide letter-spacing; dramatic full-bleed imagery; title anchored in the bottom third.
   - *Atmosphere:* Golden radial amber glow (`rgba(245,184,46,0.2)`), top and bottom black scrims, left hinge shadow.

2. **"Business Law" (`bl`) — Monumental Editorial Noir (Top Title)**
   - *Inspiration:* Olivia Wilson's *"Space"* (`book designs/image copy 2.png`) featuring high-contrast monochrome imagery and electric cyan highlights.
   - *Typography:* Monumental Roman serif (`Cinzel`) in pure bone white with wide letter-spacing (`tracking-[0.24em]` to `0.38em`) set near the top of the cover.
   - *Layout:* Title at the very top; small caps author line directly underneath; bottom area anchored by a clean accent rule, subtle category seal, and semester badge.
   - *Atmosphere:* Pitch obsidian black backdrop, left spine shadow, atmospheric gradient fading into deep shadow.

3. **"Marketing Management" (`mm`) — Classic Editorial Noir with Star Flourish**
   - *Inspiration:* Fyodor Dostoevsky's *"The Idiot"* (`book designs/image copy.png`).
   - *Typography:* Uppercase Roman serif (`Cinzel`), dual-line hierarchy, accompanied by Peter Drucker's quote at top-left.
   - *Ornament:* Symmetrical gold hairline rules flanking a four-point diamond star ornament (`— ❖ —`).

4. **"Financial Accounting" (`fa`) — Double-Exposure Chrome Silhouette**
   - *Inspiration:* Darrin Collins's *"Native Invisibility"* (`book designs/image.png`).
   - *Typography:* Metallic beveled chrome uppercase (`Bebas Neue` / `Impact`), horizontal anamorphic lens flare with a glowing flare center.

5. **"E-Commerce & Digital Business" (`e-com`) — High-Tech Cyber HUD**
   - *Inspiration:* *"Rise of the Cyborgs"* (`book designs/image copy 3.png`).
   - *Typography & Aesthetics:* Electric Cadmium Yellow (`#FACC15`), amber spine, biometric concentric HUD reticles, telemetry data chips.

---

## 2. Core Architectural Principle: Strict Separation of Art and Typography

1. **Textless Artwork:** Every artwork asset must be strictly pictorial and textless. No background image may contain embedded English titles, author names, or publisher logos.
2. **Code-Rendered Typography:** Every word, numeral, label, ornament, and metadata badge on the cover is rendered purely via code (CSS, SVG, HTML).
3. **Fallback Resiliency:** If an image is flagged for text, is missing, or fails to load, a designed editorial fallback (accent-tinted gradient, subtle guilloche/dot texture, faint monogram initial) is rendered with the exact same typographic layout.

---

## 3. Layer Stack (Back to Front)

The generated cover face is composed of five strict layers:

```mermaid
flowchart TD
    L1["Layer 1: Textless Artwork (object-fit: cover, full bleed) / Designed Fallback"]
    L2["Layer 2: Color-Grading & Lighting (vignette, scrims, accent tint)"]
    L3["Layer 3: Code Typography (container-query scaled, balanced, no word-breaking)"]
    L4["Layer 4: Fine Details & Ornaments (accent hairline rules, 4-point star/diamond)"]
    L5["Layer 5: Book Effects & Badges (spine shadow, page edge highlight, gloss, TU badge)"]

    L1 --> L2 --> L3 --> L4 --> L5
```

### Detailed Layer Specifications:
- **Layer 1: Artwork Foundation**
  - Textless photographic or illustrative asset, full bleed (`object-fit: cover`, `object-position: center`).
  - Loading state: sleek dark slate shimmer placeholder (`bg-slate-900 animate-pulse`).
  - Fallback state: deep obsidian-to-midnight gradient (`from-slate-950 via-[#0A101D] to-slate-950`), a subtle dot matrix / geometric SVG pattern, and a large faint initial letter (`opacity-10 font-serif` at 45% container height).
- **Layer 2: Color-Grading Layer**
  - Dark vignette: radial gradient (`radial-gradient(circle at 50% 45%, transparent 35%, rgba(2, 6, 23, 0.75) 100%)`).
  - Top scrim: `bg-gradient-to-b from-black/85 via-black/40 to-transparent` (ensures top badge and top-positioned titles have pristine contrast).
  - Bottom scrim: `bg-gradient-to-t from-black/90 via-black/60 to-transparent` (ensures bottom-positioned titles and footer metadata have crisp legibility).
  - Subtle accent tint: radial glow (`radial-gradient(circle at 50% 30%, ${accent}22 0%, transparent 70%)`) blending the cover's custom color into the dark palette.
  - Left hinge shadow: `w-3 bg-gradient-to-r from-black/75 to-transparent` along the left spine groove.
- **Layer 3: Typography Layer**
  - Container-query driven sizing (`cqw` units) on a container with `container-type: inline-size`.
  - Non-breaking typography rules:
    - `word-break: normal;`
    - `overflow-wrap: normal;`
    - `hyphens: none;`
    - `text-wrap: balance;`
- **Layer 4: Fine Details & Ornaments**
  - Symmetrical accent rules: `h-[1px]` or `h-[1.5px]` gradient line colored with the subject's accent.
  - Classical star / diamond flourish: 4-point star SVG (`M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z`) centered between hairline dividers.
  - Small caps letter-spaced metadata labels (tracking `0.25em` to `0.35em`).
- **Layer 5: Book Anatomy Chrome & Badges**
  - Left spine hinge crease and 1px highlight (`border-l border-white/10`).
  - Right page edge stack illusion and rim highlight (`border-r border-white/5`).
  - Soft diagonal gloss sheen (`linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.05) 48%, rgba(255,255,255,0.09) 50%, transparent 54%)`).
  - Existing `TU` badge (top corner) and `"Coming soon"` badge (when `isComingSoon = true`), positioned clear of title text.

---

## 4. The Two Layout Variants

### 4.1 Variant "top": Monumental Roman Editorial (Space Reference)
*Target subjects:* Legal frameworks, corporate governance, economics, research methods, and analytical theory.

- **Title Position:** Positioned in the upper region of the cover below the university badge, centered horizontally.
- **Top Clearance:** Generous top padding (`pt-10 sm:pt-11` / `16cqw`) to ensure the title area is completely clear of the top-left "TU" badge and top-right "Coming soon" pill.
- **Title Typography:**
  - Font: `Cinzel`, Roman serif uppercase.
  - Weight: `font-bold` (700) or `font-black` (900).
  - Letter-spacing: Wide letter-spacing (`0.12em` to `0.24em`).
  - Color: Bone white (`#FFFFFF`) with subtle warm/accent drop shadow.
- **Author Line:** Directly below the title:
  - Font: `Cinzel` or `Cormorant Garamond` uppercase.
  - Text: `authorLine` (default `"BY BBA EASY NOTES"`).
  - Size: ~`3.2cqw`.
  - Letter-spacing: `0.28em` to `0.32em`.
  - Color: Slate-300 / muted accent.
- **Bottom Footnote Area:**
  - Symmetrical accent rule (`w-20` to `w-28` gradient line with accent color).
  - Label: `"SEMESTER N • BBA ACADEMIC SERIES"` in small caps letter-spaced text.
  - Subtle discipline tag or year seal (`"2026 EDITION"` or `"TU ACADEMIC CURRICULUM"`).

### 4.2 Variant "bottom": Classic Literary Atmospheric (Principles of Management Reference)
*Target subjects:* Management foundations, marketing, human resources, organizational behavior, business communication.

- **Top Header Area:**
  - Centered academic series badge:
    - Line 1: `"S E M E S T E R   N"` in `Cormorant Garamond` or `Cinzel` uppercase, letter-spaced `0.35em`.
    - Line 2: `"BBA Academic Series"` in accent color, letter-spaced `0.22em`.
  - Positioned safely between the left "TU" badge and right pills.
- **Title Position:** Positioned in the bottom third of the cover above the footer margin.
- **Title Typography:**
  - Font: `Playfair Display` or `Cinzel` serif.
  - Weight: `font-bold` (700) to `font-black` (900).
  - Letter-spacing: Elegant moderate tracking (`0.02em` to `0.10em`).
  - Color: Warm champagne gold (`#FDE68A`) or luminous white with accent glow.
- **Flourish & Author Line:**
  - Symmetrical accent rules with centered 4-point diamond star (`— ❖ —`).
  - Author attribution: `"BY BBA EASY NOTES"` (or custom `authorLine`) in small caps.
  - Optional tagline: italic serif (`Cormorant Garamond`) in white/85 leading-snug.

---

## 5. Typography Sizing Algorithm (Container Query Scaling)

To ensure that no title ever breaks mid-word (preventing horrors like `"Finan / cial"`), and scales from compact cards (160px) to full desktop displays (300px+):

### 5.1 Container Setup
```css
.bba-cover-container {
  container-type: inline-size;
  width: 100%;
  height: 100%;
}
```

### 5.2 Dynamic Font Size Computation
Let:
- $W_{\max} = \text{length of the longest word in the title (in characters)}$
- $L_{\text{total}} = \text{total length of the title (in characters)}$
- $C = \text{container width in container query units (100cqw)}$
- Available text width $A \approx 82\text{cqw}$ (allowing 9cqw side padding on left and right)

The font size $S$ (in `cqw`) is computed dynamically:
1. **Constraint by Longest Word:**
   For serif uppercase fonts (`Cinzel`), character width ratio $\approx 0.68$:
   $$S_{\text{word}} = \frac{A}{W_{\max} \times 0.68}$$
2. **Constraint by Total Character Length:**
   Titles span 1 to 4 balanced lines. For total length $L_{\text{total}}$:
   - $L_{\text{total}} \le 12$: $S_{\text{len}} \approx 11.5\text{cqw}$
   - $13 \le L_{\text{total}} \le 22$: $S_{\text{len}} \approx 9.5\text{cqw}$
   - $23 \le L_{\text{total}} \le 34$: $S_{\text{len}} \approx 8.0\text{cqw}$
   - $35 \le L_{\text{total}} \le 48$: $S_{\text{len}} \approx 6.8\text{cqw}$
   - $L_{\text{total}} > 48$: $S_{\text{len}} \approx 5.8\text{cqw}$
3. **Bounded Size:**
   $$S = \text{clamp}(5.5\text{cqw}, \min(S_{\text{word}}, S_{\text{len}}), 12.0\text{cqw})$$

### 5.3 Word Fitting Verification
With this formula:
- `"Financial Accounting"` ($W_{\max} = 10$, $L = 20$): $S \approx 9.5\text{cqw}$. "Financial" and "Accounting" fit on 2 balanced lines without hyphens.
- `"Business Research Methods"` ($W_{\max} = 8$, $L = 25$): $S \approx 8.0\text{cqw}$. Fits across 2 or 3 lines.
- `"Organizational Behavior"` ($W_{\max} = 14$, $L = 23$): $S_{\text{word}} \approx 8.6\text{cqw}$, $S \approx 8.0\text{cqw}$. "Organizational" fits unbroken on line 1; "Behavior" on line 2.
- `"Management Information System"` ($W_{\max} = 11$, $L = 28$): $S \approx 8.0\text{cqw}$.
- `"Entrepreneurship and Enterprise Development"` ($W_{\max} = 16$, $L = 44$): $S_{\text{word}} \approx 7.5\text{cqw}$, $S \approx 6.8\text{cqw}$. Unbroken words across 3 lines.
- `"Seminar on Contemporary Issues of Macro Economics"` ($W_{\max} = 12$, $L = 49$): $S \approx 5.8\text{cqw}$. Fits neatly in 4 lines.

---

## 6. Color Palette & Accent Rules

| Domain | Accent Color | Accent Name | Mood / Symbolic Anchor |
| :--- | :--- | :--- | :--- |
| Management | `#F59E0B` | Amber Gold | Warm leadership, strategic vision, foundation |
| Finance | `#10B981` | Emerald Green | Capital growth, investment clarity, monetary trust |
| Accounting | `#CBD5E1` / `#94A3B8` | Platinum Slate | Precise ledgers, balance sheets, metallic clarity |
| Marketing | `#EC4899` / `#F43F5E` | Rose Crimson | Creative resonance, consumer psychology, public voice |
| Economics | `#0D9488` | Deep Teal | Equilibrium, market dynamics, societal welfare |
| Business Law | `#06B6D4` | Electric Cyan | Pure justice, contractual truth, legal frameworks |
| Information Technology | `#6366F1` | Digital Indigo | Systems architecture, cyber logic, enterprise data |
| Human Resources | `#F97316` | Warm Terracotta | People, organizational dynamics, cultural empathy |

---

## 7. Quality Checklist for Generated Covers

- [x] Textless artwork only — zero embedded English title/author graphics.
- [x] Every word rendered by code in container query units (`cqw`).
- [x] `word-break: normal`, `hyphens: none`, `text-wrap: balance` strictly enforced.
- [x] Titles up to 60 characters fit without overflow across 1–4 lines.
- [x] Top and bottom gradient scrims guarantee 100% WCAG contrast.
- [x] University badge ("TU") and "Coming soon" pill do not collide with title.
- [x] Left spine shadow and right edge highlights match physical 3D book shell.
- [x] Graceful fallback with accent gradient, geometric texture, and monogram letter.
