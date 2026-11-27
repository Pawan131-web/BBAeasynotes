# Notice Board Specification & Historical Audit

This document records the original design and behavior of the Notice Board from commit `bde75d2` ("Before connecting the API"), and documents the real-data implementation established under Task N1.

---

## 1. Original Implementation Audit (Commit `bde75d2`)

In commit `bde75d2`, the notice board consisted of two primary components:
1. `src/components/home/FloatingNoticeBoard.js` (dock container)
2. `src/components/home/NoticeBoardFeed.js` (social feed, stories row, and modal)

### 1.1 Floating Dock Shell (`FloatingNoticeBoard.js`)
- **Dock Positioning**: Fixed to bottom-right viewport (`fixed bottom-0 right-2.5 sm:right-6 z-50`).
- **Responsive Dimensions**:
  - Collapsed: `w-[270px] sm:w-[300px] h-[50px] sm:h-[52px]`
  - Expanded: `w-[calc(100vw-20px)] sm:w-[395px] xl:w-[415px] h-[580px] sm:h-[620px] max-h-[85vh]`
- **Header Bar**:
  - Left: 32px circular avatar (`/updatedsitelogo.png`) with green status dot at 5 o'clock indicator (`bg-emerald-500`).
  - Title: "Notice Board" with a red unread pill badge displaying `"3"` (`bg-rose-500 text-white`).
  - Right action controls:
    - Search icon button (toggled search input inside the feed).
    - Options button (`···`) opening a dropdown menu ("View all notices", "Request to post", "Search notice feed").
    - Pencil/compose button (opened the Request to Post modal).
    - Chevron toggle button (up arrow when collapsed, down arrow when expanded).
- **Distraction-Free Mode**: Automatically hidden when `pathname.includes("/read")`.

### 1.2 Feed Header & Top Controls (`NoticeBoardFeed.js`)
- **Top App Bar** (rendered when standalone / not in floating dock):
  - Brand Link: `bbaeasynotes` with signature coral teardrop SVG droplet.
  - Search toggle button (`aria-label="Search posts"`).
  - Primary Action Button: `+ Request Post` button with blue-to-indigo gradient.
- **Search Bar**: Collapsible text input filtering posts in real-time.

### 1.3 Stories / Highlights Row
- **Visual Styling**: Horizontal scrolling row (`overflow-x-auto scrollbar-none`) with 50px circular avatars.
- **"Your story" Circle**:
  - Gray border (`bg-slate-200`) with white border and a blue circular `+` badge at bottom-right.
  - Clicking opened the "Request to Post" modal.
- **Highlight Story Circles**:
  - Colorful gradient ring: `bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600` (or blue when active).
  - Clicking filtered feed posts by matching `post.id === story.filterId`.

### 1.4 Post Cards
- **Author Line**:
  - 36px circular avatar with gradient ring.
  - Author handle (`bbaeasynotes`), verified blue checkmark icon.
  - Timestamp and location line (e.g. `Pinned · Welcome`, `14 hours ago · Tribhuvan University`).
  - Options button (`···`) invoking share.
- **Media Presentation**:
  - Photo: Full-width container (`aspect-[4/3]` or `aspect-16/10`) using Next.js `<Image>`.
  - Video: `<video src="..." controls playsInline preload="metadata">`.
  - Text: Colored gradient container with bold headline.
- **Reactions & Engagement Toolbar** (Historical mock elements):
  - Heart like button with counter (`3,840`).
  - Comment bubble button with counter (`298`).
  - Paper-plane share button with counter (`215`).
  - Bookmark save button.
- **Comments Drawer**:
  - Expandable drawer rendering mock comments and an input field to submit local comments.
- **Caption & Tags**:
  - Author name bolded, caption text, and hashtag pills (e.g. `#BBA #Notice`).

### 1.5 Request to Post Modal
- **Header**: "Request to Post on BBA EasyNotes" with disclaimer "Admin verification by @bbaeasynotes required before publication".
- **Fields**: Name / Representative, College / Campus, Post Category dropdown, Notice Title, Description / Details, and image file attachment zone.
- **Verification Notice**: Informational box noting that submissions undergo manual admin verification.
- **Success State**: "Notice Submitted for Verification!" confirmation view with "Pending Admin Review" badge.

---

## 2. Real-Data Architecture (Task N1)

Under Task N1, the Notice Board is restored to its original visual aesthetic while fully connected to the backend API according to `frontend/docs/DESIGN_FREEZE.md` and `frontend/docs/CONNECT_RULES.md`.

### 2.1 Data Sources
- **Posts**: Loaded via `getNotices({ type: "notice", limit: 30 })` from `GET /api/notices?type=notice`.
- **Stories**: Loaded via `getNotices({ type: "story", limit: 30 })` from `GET /api/notices?type=story`.
- **Post Requests**: Submitted via `sendMessage({ type: "request", name, email, message, website })` to `POST /api/messages`.

### 2.2 Stories Row & Full Story Viewer
1. **Stories Row**:
   - First circle: "Your story" with the `+` badge, opening the Request to Post modal.
   - Subsequent circles: Published stories returned by the API with gradient borders and titles.
2. **Interactive Story Viewer**:
   - Clicking any story opens a modal story viewer overlay.
   - Displays the active story's media (image or video), title, and body caption.
   - Segmented progress bar at the top indicating current story index.
   - Next / Previous story navigation buttons.
   - Keyboard navigation:
     - `Escape`: Closes story viewer.
     - `ArrowLeft`: Moves to previous story.
     - `ArrowRight`: Moves to next story.
   - Audio Policy: **Never autoplay video with sound.** Videos in the story viewer are strictly muted by default (`muted`, `playsInline`).

### 2.3 Media Rendering Standards
- **YouTube Videos**:
  - Detected using strict 11-character regex: `[a-zA-Z0-9_-]{11}` across `youtube.com` and `youtu.be` URLs.
  - Rendered as a video thumbnail (`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`) with a play button overlay.
  - Embeds the player **ONLY after user click**.
  - Player domain is strictly sandboxed to `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`.
  - **Security Rule**: No non-YouTube URLs are ever loaded into an `<iframe>`.
- **Direct Videos**:
  - URLs ending in `.mp4` or `.webm` render a native `<video controls preload="metadata" playsInline>` element.
- **Other Video Links**:
  - Render a clean "Watch video ↗" external button opening with `target="_blank" rel="noopener noreferrer"`.
- **Images**:
  - Rendered using standard `<img>` with `loading="lazy"` and `referrerPolicy="no-referrer"`.
  - Gracefully hidden (`display: none`) if image loading fails (`onError`).
  - Safe protocol validation: accepts `http:` and `https:` in development; strictly requires `https:` in production (`process.env.NODE_ENV === "production"`).

### 2.4 Allowed Exceptions & Removed Features
In accordance with `DESIGN_FREEZE.md` and Task N1 rules:
- **Removed**: Like, comment, and bookmark counters and action buttons (unbacked mock counters).
- **Removed**: Comments drawer and local mock comment storage.
- **Removed**: Hardcoded unread badge (`3`) on the dock header.
- **Removed**: Search toggle and search inputs.
- **Retained**: Native Web Share API button with fallback to copying the current page link to the clipboard.
- **States**: `EmptyState` when no notices are published, `ErrorState` on API error. No mock data fallbacks.

### 2.5 Request a Post Form
- **Fields**:
  - `name`: 2 to 80 characters.
  - `email`: Valid email format, maximum 120 characters.
  - `imageUrl` (optional): Valid URL, maximum 500 characters.
  - `videoUrl` (optional): Valid URL, maximum 500 characters.
  - `message`: Main note/description, 10 to 2000 characters.
  - `website`: Hidden honeypot field for anti-bot protection.
- **Helper Text**:
  `"Image upload is not available yet. Paste a link to your image. We review every request before anything is posted."`
- **Composed Message Format**:
  Submissions are composed into a single plain-text string sent via `sendMessage({ type: "request", ... })`:
  ```text
  Request a post

  Image: <imageUrl>
  Video: <videoUrl>

  <visitor's message>
  ```
  *(Image and Video lines are included only if provided).*
- **Limits & Error Handling**:
  - Live character counter displaying `${composedLength}/2000`.
  - Form validation prevents submission if total composed text exceeds 2000 characters.
  - Inline error feedback for validation issues (400) and rate limits (429).
  - Submissions are kept strictly private in the admin inbox and never displayed publicly.
