# Notice Board Original Design & Parity Audit

**Commit Reference:** `bde75d20fa1aaa5e41b57bfb7651721261326c78` ("Before connecting the API", Nov 17, 2026)  
**Governing Standard:** `frontend/docs/DESIGN_FREEZE.md` (Zero unauthorized visual/behavior changes)

---

## 1. What the Original Design Had (`bde75d2`)

In commit `bde75d2`, the Notice Board consisted of two core components:
1. `src/components/home/FloatingNoticeBoard.js` (The floating LinkedIn-style messaging dock)
2. `src/components/home/NoticeBoardFeed.js` (The social feed phone/app shell container)
3. `src/components/home/NoticeBoardSection.js` (The home page section wrapper)

### A. The Floating Docked Bar & Portrait Drawer
- **Dock Positioning & Shell:**
  - Fixed dock: `fixed bottom-0 right-2.5 sm:right-6 z-50 flex flex-col items-end transition-all duration-300 ease-out select-none`
  - Collapsed dimensions: `w-[270px] sm:w-[300px] h-[50px] sm:h-[52px]`
  - Expanded drawer dimensions: `w-[calc(100vw-20px)] sm:w-[395px] xl:w-[415px] h-[580px] sm:h-[620px] max-h-[85vh]`
  - Outer frame: `w-full h-full bg-white rounded-t-2xl shadow-[0_-8px_32px_rgba(15,23,42,0.14)] border border-slate-200/90 flex flex-col overflow-hidden`
  - Distraction-free route bypass: Hides completely when `pathname.includes('/read')`.

### B. Header Bar (Dock Header & Standalone App Bar)
- **Dock Header Bar (`FloatingNoticeBoard.js`):**
  - Dimensions: `h-[50px] sm:h-[52px] px-3 sm:px-3.5 bg-white border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition-colors shrink-0`
  - **Left Avatar with 5 O'clock Status Indicator:**
    - 32px circle: `relative w-8 h-8 rounded-full shrink-0 ring-1 ring-slate-200/80 bg-slate-50`
    - Contained image: `/updatedsitelogo.png` object-contain
    - Active green online dot: `absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-500/30`
  - **Title & Badge:**
    - Title: `text-[13.5px] sm:text-[14.5px] font-bold text-slate-800 tracking-tight truncate` ("Notice Board")
    - Unread pill badge: `px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-rose-500 text-white shadow-2xs`
  - **Right Header Actions:**
    - Search Icon button (visible when drawer is open): `w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors`
    - Options Menu (`···`) button with animated dropdown: `w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600`
    - Dropdown menu: `absolute right-0 bottom-full mb-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200/90 py-1.5 z-50 text-xs font-semibold text-slate-700 animate-fade-in`
    - Compose / Pencil Icon button: `w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-slate-900`
    - Chevron Toggle button: `w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600` (pointing up when collapsed, down when expanded)
- **Standalone Top App Bar (`NoticeBoardFeed.js` when `!isFloating`):**
  - Dimensions: `p-3 sm:p-3.5 border-b border-slate-100 flex items-center justify-between bg-white/95 backdrop-blur-md shrink-0`
  - Brand wordmark: `font-blink-brand text-[25px] sm:text-[28px] font-bold text-slate-950 tracking-tight leading-none` with signature coral teardrop SVG droplet accent (`linearGradient #FB7185 -> #F43F5E -> #FB923C`)
  - Search toggle button, notification bell with unread badge, and `+ Request Post` pill button (`bg-gradient-to-r from-blue-600 to-indigo-600`)

### C. Expandable Client-Side Search Bar
- Input shell: `px-3.5 py-2 border-b border-slate-100 bg-slate-50/80 flex items-center gap-2 animate-fade-in`
- Real-time client-side filter across notice titles, captions/body, and tags with empty-state message: `No notices found matching "<query>"`
- "Clear" button to immediately reset query.

### D. Stories / Highlights Row
- Row container: `py-2.5 px-3 border-b border-slate-100 bg-slate-50/40 shrink-0 overflow-x-auto scrollbar-none`
- Flex container: `flex items-center gap-3 w-max`
- **"Your story" Item:**
  - 50px circle: `relative w-[50px] h-[50px] rounded-full p-[2px] bg-slate-200 group-hover:bg-slate-300 transition-colors`
  - Profile image: `/bbaeasynoteslogo.png`
  - Bottom-right badge: `absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-black border-2 border-white shadow-xs group-hover:scale-110 transition-transform` with `+`
  - Label: `text-[10px] font-bold text-slate-700 whitespace-nowrap` ("Your story")
  - Action: Opens the Request to Post modal.
- **Published Stories Items:**
  - 50px circle with gradient ring: `relative w-[50px] h-[50px] rounded-full p-[2.5px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 group-hover:scale-105 transition-all`
  - Inner avatar with 2px white border: `rounded-full overflow-hidden bg-white border-2 border-white`
  - Label: `text-[10.5px] font-semibold text-slate-600 group-hover:text-slate-900 whitespace-nowrap max-w-[58px] truncate transition-colors`
  - Action: Opens the Story Viewer modal.

### E. Interactive Story Viewer Modal
- Backdrop: `fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none animate-fade-in`
- Card: `relative w-full max-w-md h-[88vh] max-h-[700px] bg-slate-950 text-white rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-white/10`
- Top segmented progress bars for all active stories: `h-1 flex-1 rounded-full overflow-hidden bg-white/25`
- Story header: Avatar, title, relative date/time, and close button `&times;`
- Media view: Full portrait/contain video or photo
- Navigation: Left/right arrow keys, touch tap left/right, swipe, Escape to close.

### F. Post Card Structure & Typography
- Container: `<article key={notice.id} className="p-3.5 sm:p-4 bg-white flex flex-col gap-3">`
- **Post Top Header:**
  - Avatar: `relative w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 shrink-0`
  - Verified Author Line: `bbaeasynotes` (`text-[13.5px] font-extrabold text-slate-900 tracking-tight truncate`) + Blue verified checkmark SVG (`text-blue-500 w-3.5 h-3.5`)
  - Subtitle: `text-[10.5px] text-slate-500 font-medium truncate` formatted as: `"Pinned · Tag · Official Portal"` or `"{time} · {tag} · Official Portal"`
  - Options Button: `···` (`text-slate-400 hover:text-slate-700 p-1 rounded-full`)
- **Post Media Layout:**
  - Video: `relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 shadow-xs border border-slate-200/80`
  - Photo: `relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200/70 shadow-xs group bg-slate-100` with object-cover
- **Caption & Narrative:**
  - Title as Post Heading: `text-[13.5px] sm:text-sm font-bold text-slate-900 leading-snug tracking-tight`
  - Body Caption: PLAIN TEXT with line breaks preserved (`whitespace-pre-line break-words text-xs sm:text-[13px] text-slate-800 leading-relaxed font-semibold`), never raw HTML
  - Tag pill: Small colored label in the original tag style (`text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-full`)
- **Action Row:**
  - `flex items-center justify-between pt-0.5`
  - Left group: Share button (`w-5 h-5 group-hover:scale-110 text-slate-800 hover:text-blue-600`)
  - Right group: Bookmark/Save button (`w-5 h-5 text-slate-800 hover:text-amber-500`, amber-500 filled when saved)
  - Zero fake counts, zero unbacked comment boxes; spacing and padding preserved 1:1.

### G. Request to Post Modal
- Modal Container: `fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in`
- Card: `relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]`
- Shield verification notice banner (`🛡️ Admin Verification: All student news...`)
- Real input fields: Name, Email, Message, Image URL, Video URL, hidden honeypot (`website`)
- Connected to real backend endpoint `POST /api/messages` with `type: "request"`
- Success verification screen with status badge: `⏳ Verification Status: Pending Admin Review`

---

## 2. Comparison: Original (`bde75d2`) vs Current Implementation

| Feature / Element | Original (`bde75d2`) | Current Implementation | Parity Status / Difference |
|---|---|---|---|
| **Dock Header Unread Badge** | Rose badge with count (`3`) next to title | Completely removed | **Diverged** (Must restore dynamic unread count from `localStorage`) |
| **Dock Header Search Icon** | Dedicated search button visible when open | Removed | **Diverged** (Must restore search toggle) |
| **Dock Header Options Menu** | Dedicated 3-dot menu with real actions | Stripped down to single action | **Diverged** (Must restore "Copy link", "Saved on this device", "Request a post") |
| **Stories Row "Your story"** | 50px circle with profile logo + blue plus badge | Preserved but styled plainly | **Needs polish** (Restore 1:1 original classes) |
| **Stories Rings** | `bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600` | Preserved | **Parity intact** |
| **Post Card Header Subtitle** | Single line: `"Pinned · Tag · Official Portal"` | Replaced with multiple separate tags & date | **Diverged** (Must restore exact subtitle line format) |
| **Post Card Options Button** | `···` menu on top-right of every post | Replaced by single share icon | **Diverged** (Must restore 3-dot options with Share & Save actions) |
| **Post Card Action Row** | `flex items-center justify-between` with Share & Bookmark | Completely removed in some views | **Diverged** (Must restore original action row layout without fake counts) |
| **Caption Formatting** | Plain text caption with `whitespace-pre-line` | Partially preserved | **Must enforce** strictly plain text, never HTML |
| **Image Resolution & Fallback** | Site-relative (`/notices/x.webp`) & https URLs | Only accepted external http/https | **Diverged** (Must accept `/notices/*` site-relative paths from NB1) |
| **Save / Bookmark Feature** | Browser `localStorage` bookmarking | Not connected | **Diverged** (Must implement honest client-side bookmarks with "Saved on this device" filter) |
| **Home Page Notice Section** | `NoticeBoardSection.js` returned `null` | Returns `null` | **Alignment needed** (Connect `NoticeBoardSection` to `NoticeBoardFeed isFloating={false}`) |

---

## 3. Restoration & Data Connection Architecture

1. **Unread Counter Algorithm (`localStorage`):**
   - Store timestamp key `bba_notice_last_opened`.
   - On first visit: count up to 9 notices published; if > 9 show `"9+"`.
   - Subsequent visits: count notices where `new Date(notice.publishedAt).getTime() > Number(lastOpened)`.
   - When drawer expands: reset count to 0 and record current timestamp in `localStorage`.
   - Hide badge when unread count is 0.

2. **Client-Side Saved Notices (`localStorage`):**
   - Store array of saved IDs in `bba_saved_notices`.
   - Toggling bookmark updates state and `localStorage` without any network calls.
   - Header options menu offers `"Saved on this device (N)"` filter toggle to easily view bookmarked posts.

3. **Relative Time Calculation:**
   - `< 1m`: "Just now"
   - `< 60m`: `${m}m ago`
   - `< 24h`: `${h}h ago`
   - `<= 7d`: `${d}d ago`
   - `> 7d`: localized date string (e.g. "Nov 20, 2026")

4. **Media Handling:**
   - `imageUrl`: Supports both full `https://` URLs and site-relative `/notices/...` paths.
   - Images render standard `<img>` with `loading="lazy"`, `referrerPolicy="no-referrer"`, and graceful `onError` hide.
   - `videoUrl`: Strict YouTube embed via `youtube-nocookie.com` on click, direct `.mp4`/`.webm`, or fallback external link.
