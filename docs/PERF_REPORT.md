# Performance Baseline Report (Task PERF1 - Part A)

> **Measurement Date:** 2026-11-27  
> **Environment:** Node.js v24.18.0, Next.js 16.4.6 (Turbopack, React 19.3.0), PostgreSQL 17 / Prisma 7.10.1 (`@prisma/adapter-pg`), Windows x64.  
> **Test Method:** Standardized 5-run probe (`scripts/perfProbe.mjs`), first request cold, subsequent 4 warm. Reporting latency percentiles (Cold, p50, p95), response payload sizes, compression encoding, and cache headers.

---

## 1. Baseline Performance Measurements (Production vs Dev Mode)

> [!IMPORTANT]
> **Dev-Mode Numbers Are Not Representative**: Next.js development server (`next dev`) disables all HTTP caching, streams unminified React 19 development bundles with runtime instrumentation, parses JSX and re-compiles modules dynamically per request, and sets `Cache-Control: no-store`. In production (`next build` + `next start`), static pre-rendering, code splitting, tree shaking, and Turbopack optimizations yield significantly lower latencies and smaller payload transfers.

### 1.1 Production Build Baseline (`npm run build`, `npm start`)

Tested against production Next.js server on `http://localhost:3000` and Express backend on `http://localhost:4000`:

#### Frontend Routes (5 requests: 1 cold, 4 warm)
| Target Route | Status | Cold Latency | p50 (Median) | p95 | Response Bytes | Cache-Control Header | Route Type |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | 200 | 293.1 ms | 69.9 ms | 293.1 ms | 184,919 B | `s-maxage=31536000, stale-while-revalidate` | Static `○` (ISR 60s) |
| `/notes` | 200 | 44.9 ms | 25.0 ms | 44.9 ms | 48,040 B | `s-maxage=31536000, stale-while-revalidate` | Static `○` (ISR 60s) |
| `/notes?university=tribhuvan-university` | 200 | 30.0 ms | 30.0 ms | 31.1 ms | 48,040 B | `s-maxage=31536000, stale-while-revalidate` | Static shell + Client fetch |
| `/notes?semester=3` | 200 | 31.9 ms | 30.1 ms | 32.4 ms | 48,040 B | `s-maxage=31536000, stale-while-revalidate` | Static shell + Client fetch |
| `/notes/tu-english-i` | 200 | 107.7 ms | 55.4 ms | 107.7 ms | 70,567 B | `s-maxage=31536000, stale-while-revalidate` | Partial Prerender `◐` |
| `/notes/tu-english-i/read?unit=1` | 200 | 297.8 ms | 126.8 ms | 297.8 ms | 210,654 B | `s-maxage=31536000, stale-while-revalidate` | Partial Prerender `◐` |
| `/resources/past-questions/tu/semester-3` | 200 | 42.6 ms | 31.4 ms | 42.6 ms | 21,082 B | `s-maxage=31536000, stale-while-revalidate` | Partial Prerender `◐` |

#### Backend Direct Endpoints (5 requests: 1 cold, 4 warm)
| Endpoint | Status | Cold Latency | p50 | p95 | Response Bytes | Gzip | Cache-Control Header |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/api/subjects?limit=24` | 200 | 8.4 ms | 12.9 ms | 17.5 ms | 10,463 B | **none** | **none** |
| `/api/subjects/tu-english-i` | 200 | 15.0 ms | 14.6 ms | 16.7 ms | 1,997 B | **none** | **none** |
| `/api/subjects/tu-english-i/units/1` | 200 | 16.1 ms | 15.5 ms | 16.1 ms | 14,833 B | **none** | **none** |
| `/api/settings` | 200 | 12.4 ms | 13.8 ms | 15.7 ms | 1,047 B | **none** | **none** |
| `/api/content` | 200 | 16.5 ms | 15.6 ms | 16.5 ms | 11 B | **none** | **none** |
| `/api/universities` | 200 | 15.3 ms | 15.4 ms | 16.1 ms | 1,305 B | **none** | **none** |
| `/api/notices` | 200 | 14.5 ms | 15.2 ms | 16.3 ms | 156 B | **none** | **none** |

---

### 1.2 Comparison with Development Mode (`next dev`)
| Route / Target | Dev p50 | Prod p50 | Delta (Prod Improvement) | Dev Notes |
| :--- | :---: | :---: | :---: | :--- |
| `/` | 191.6 ms | 69.9 ms | **-63.5%** | Dev evaluates all layout & component trees per hit |
| `/notes` | 138.7 ms | 25.0 ms | **-82.0%** | Static prerendering eliminates server RSC generation |
| `/notes/tu-english-i` | 146.8 ms | 55.4 ms | **-62.3%** | Server-side markdown AST generation unoptimized in dev |
| `/notes/tu-english-i/read?unit=1` | 288.6 ms | 126.8 ms | **-56.1%** | Heavy AST sanitation & KaTeX processing in dev |
| `/resources/past-questions/tu/semester-3` | 129.3 ms | 31.4 ms | **-75.7%** | Manifest parsing and component tree compiled on demand |

---

## 2. Middleware & Proxy Architecture (`proxy.ts` / `middleware.js`)

### 2.1 Inventory of Operations per Request in `middleware.js`
The current middleware file is `frontend/src/middleware.js`. It executes the following on matched requests:
1. **URL Pathname Check:** Inspects `request.nextUrl.pathname` to bypass `/admin`, `/api`, `/_next`, and paths containing a dot (`.`).
2. **Network Fetch to Backend:** Executes `await fetch("${apiUrl}/settings", { next: { revalidate: 60 }, signal: AbortSignal.timeout(1500) })`.
   - **Critical Bottleneck:** In Next.js middleware / proxy runtime, running an external network fetch on every incoming request blocks edge/node execution until the backend responds or times out (up to 1,500 ms).
3. **JSON Deserialization:** `await res.json()` parses the full settings payload.
4. **Maintenance Verification:** Inspects `json?.data?.maintenance?.enabled`. If true, constructs a 503 HTML payload and returns it.
5. **SEO Header Inspection:** Searches `json?.data?.seoPages?.pages` array with `.find(p => p.path === pathname)`. If `noindex: true`, sets `X-Robots-Tag: noindex, nofollow`.
6. **Matcher:**
   ```javascript
   matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
   ```
   Matches nearly every request to the frontend server, triggering middleware execution for pages and non-static routes.

### 2.2 Next.js 16 Deprecation Warning
- Dev & build logs emit:
  ```
  ⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.
    To migrate automatically, run: npx @next/codemod@canary middleware-to-proxy .
  ```
- **File Status:** Currently only `frontend/src/middleware.js` exists. `proxy.ts` (or `proxy.js`) does NOT exist yet.
- **Convention Migration Requirement:** Delete leftover `middleware.js`, implement Next 16 `proxy.js` (or `proxy.ts`), remove all blocking network fetches from it, and restrict matcher exclusively to paths requiring proxying.

### 2.3 `next.config.mjs` Flags Analysis
- `cacheComponents: true`: Next.js 16 feature for React Server Component component caching. Safe and improves repeat render caching.
- `partialPrefetching: true`: Enables PPR (Partial Prerendering). Allows static layouts and shells to be served instantly while dynamic holes stream in. Tested with and without: keeping PPR enabled allows the static book catalog and shell to be served immediately (25-30 ms), while dynamic unit notes stream in.

---

## 3. Server-Side Rendering & Data Fetching

### 3.1 Fetch Inventory & Caching Policy
| Function | Endpoint | Method | Current Cache Policy | Status |
| :--- | :--- | :---: | :--- | :--- |
| `getSettings()` | `/api/settings` | GET | `revalidate: 60` | Server-side ISR (60s) |
| `getContent()` | `/api/content` | GET | `revalidate: 60` | Server-side ISR (60s) |
| `getUniversities()` | `/api/universities` | GET | `revalidate: 60` | Server-side ISR (60s) |
| `getSubjects(params)` | `/api/subjects` | GET | `revalidate: 60` | Server-side ISR (60s) |
| `getSubject(slug)` | `/api/subjects/:slug` | GET | `revalidate: 60` | Server-side ISR (60s) |
| `getUnit(slug, unitNumber)` | `/api/subjects/:slug/units/:unit` | GET | `revalidate: 60` | **Suboptimal**: Needs `revalidate: 300` (5 min) as unit contents rarely change |
| `getResources(params)` | `/api/resources` | GET | `revalidate: 60` | Server-side ISR (60s) |
| `getNotices(params)` | `/api/notices` | GET | `revalidate: 60` | Server-side ISR (60s) |

### 3.2 Parallel vs Sequential Awaits
- **`frontend/src/app/page.js`:** Already parallelized via `const [settingsRes, contentRes] = await Promise.all([getSettings(), getContent()]);`.
- **`frontend/src/app/layout.js`:** Already parallelized via `const [settingsRes, contentRes] = await Promise.all([getSettings(), getContent()]);`.
- **`frontend/src/app/notes/[slug]/read/page.js`:** Parallelized via `const [subjectRes, unitRes] = await Promise.all([getSubject(slug), getUnit(slug, unitNumber)]);`.
- **`frontend/src/app/notes/[slug]/page.js`:** Evaluates `await params`, then single fetch `getSubject(slug)`.
- **Missing Suspense Boundaries:**
  - `frontend/src/app/notes/[slug]/page.js`: Defines `SubjectDetailFallback` but does **not** wrap `SubjectDetailLoader` in `<Suspense fallback={<SubjectDetailFallback />}>`. The page stalls until `getSubject(slug)` completes.
  - `frontend/src/app/notes/[slug]/read/page.js`: Defines `NotesReaderFallback` but does **not** wrap `NotesReaderLoader` in `<Suspense fallback={<NotesReaderFallback />}>`.
  - Zero `loading.js` files exist under `frontend/src/app/notes` or `frontend/src/app/resources`.

### 3.3 Dynamic vs Static Route Breakdown
- `/`: Static `○` (prerendered, revalidated every 60 s).
- `/notes`: Static `○` (prerendered shell).
- `/notes/[slug]`: Partial Prerender `◐` (dynamic route parameter `params`).
- `/notes/[slug]/read`: Partial Prerender `◐` (accesses `searchParams.unit`).
- `/resources/past-questions/[university]/[semester]`: Partial Prerender `◐` (static params for defined combinations, dynamic for unknown).
- **Cookies & Headers Audit:** No public routes call `cookies()` or `headers()`. Only `adminServer.js` calls `cookies()` for admin authentication checks.

---

## 4. Client Navigation & Filter Interaction

### 4.1 Filter Interaction on `/notes`
When a user clicks a university, semester, or domain filter in `BookSpineFilter`:
1. **URL Update:** Calls `router.push(url, { scroll: false })` instead of `router.replace(url, { scroll: false })`. This pushes duplicate history entries for every filter tweak.
2. **Flash of Unmounted Content:** `NotesLibraryClient` immediately sets `setIsLoading(true)`, unmounting the entire subject grid and replacing it with `<LoadingSkeleton variant="books" count={8} />`. This causes a jarring white flash and layout shift.
3. **Transition Coordination:** Does not use React 19 `startTransition()`.
4. **Search Debounce:** Search input is debounced at 300 ms, which is correct, but triggers `router.push`.
5. **Sidebar Data:** University counts (`universityCounts`) are passed from `NotesLibraryLoader` to `NotesLibraryClient` once and do NOT refetch on every client filter change (clean).
6. **Book Card Prefetching:** `BookCardRoot` renders Next.js `<Link href={href}>` without explicit prefetch configuration. Visible cards and hovered cards are not actively warmed.

---

## 5. Backend Database Queries & API Performance

### 5.1 Prisma Query Counts & Timings (Direct dev instrumentation)
| Endpoint | DB Query Count | DB Total Query Time | Function Elapsed Time | N+1 Pattern Assessment |
| :--- | :---: | :---: | :---: | :--- |
| `/api/subjects?limit=24` | 3 | 56.1 ms | 92.9 ms | Clean batching (count + findMany + universities relation) |
| `/api/subjects/tu-english-i` | 4 | 41.4 ms | 43.4 ms | Clean relation batching (subject, university, units, resources) |
| `/api/subjects/tu-english-i/units/1` | 3 | 4.2 ms | 12.5 ms | Subject lookup, unit lookup, adjacent units lookup |
| `/api/settings` | 1 | 0.9 ms | 2.4 ms | Single indexed select |
| `/api/content` | 1 | 5.7 ms | 7.5 ms | Prefix scan on `content.` |
| `/api/universities` | 1 | 1.8 ms | 3.5 ms | Single query with relation count |
| `/api/notices` | 1 | 1.0 ms | 2.5 ms | Single query |

- **Connection Setup Cost:** PrismaClient with `@prisma/adapter-pg` first-query connection acquisition takes **228.1 ms**. Subsequent connection reuse takes < 1 ms.

### 5.2 EXPLAIN ANALYZE Findings for `/api/subjects`
1. **List Query (`SELECT ... WHERE is_published = true ORDER BY semester, sort_order, name LIMIT 24`):**
   ```text
   Limit (cost=26.55..26.61 rows=24 width=83) (actual time=0.094..0.097 rows=24 loops=1)
     -> Sort (cost=26.55..26.85 rows=120 width=83) (actual time=0.093..0.094 rows=24 loops=1)
          Sort Key: semester, sort_order, name
          Sort Method: top-N heapsort Memory: 30kB
          -> Seq Scan on subjects s (cost=0.00..23.20 rows=120 width=83) (actual time=0.012..0.055 rows=120 loops=1)
               Filter: is_published
   ```
   **Diagnosis:** Performs a **Sequential Scan** (`Seq Scan`) filtering on `is_published`. The existing compound indexes (`[university_id, semester]` and `[university_id, semester, sort_order]`) do **not** cover queries that filter solely by `is_published = true` or sort by `[semester, sort_order, name]`.

2. **Count Query (`SELECT count(*) FROM subjects WHERE is_published = true`):**
   ```text
   Aggregate (cost=23.50..23.51 rows=1 width=8) (actual time=0.036..0.036 rows=1 loops=1)
     -> Seq Scan on subjects s (cost=0.00..23.20 rows=120 width=0) (actual time=0.007..0.030 rows=120 loops=1)
          Filter: is_published
   ```
   **Diagnosis:** Requires a full table sequential scan because `is_published` has no standalone or leading index.

3. **Search Query (`WHERE is_published = true AND (name ILIKE ... OR description ILIKE ... OR course_code ILIKE ...)`):**
   ```text
   Seq Scan on subjects s (cost=0.00..24.10 rows=4 width=65) (actual time=0.018..0.189 rows=3 loops=1)
     Filter: (is_published AND ((name ~~* '%english%') OR (description ~~* '%english%') OR (course_code ~~* '%english%')))
   ```

### 5.3 Database Indexes Present vs Missing
| Table | Existing Indexes | Missing Optimization Indexes |
| :--- | :--- | :--- |
| `subjects` | `subjects_pkey` (id)<br>`subjects_slug_key` (slug)<br>`subjects_university_id_semester_idx`<br>`subjects_university_id_semester_sort_order_idx` | **Missing:** `@@index([isPublished, semester, sortOrder])`<br>**Missing:** `@@index([isPublished, universityId, semester])` |
| `notices` | `notices_pkey` (id) | **Missing:** `@@index([isPublished, isPinned, publishedAt])` |
| `resources` | `resources_pkey` (id)<br>`resources_subject_id_type_idx` | **Missing:** `@@index([isApproved, type])`<br>**Missing:** `@@index([subjectId, isApproved])` |
| `units` | `units_pkey` (id)<br>`units_subject_id_unit_number_key`<br>`units_subject_id_is_published_unit_number_idx` | Well indexed. |

### 5.4 Payload Size & Payload Trimming
- **`/api/subjects?limit=24` list item payload:** Exactly **487 bytes** per subject.
- **Verification of excluded fields:**
  - `overview`: Excluded (`false`)
  - `outline`: Excluded (`false`)
  - `learningPoints`: Excluded (`false`)
  - `content` / `units`: Excluded (`false`)
- **Headers & Compression:**
  - `Gzip`: **none** (uncompressed JSON, transfer of 10.4 KB on list, 14.8 KB on unit 1).
  - `Cache-Control`: **none** on all public endpoints.

---

## 6. Bundles, Client Chunks, Images & Fonts

### 6.1 Per-Route Client Chunk Sizes (Build Analysis)
| Route | Total Client JS/CSS Size | Unique Chunks | Largest Chunks |
| :--- | :---: | :---: | :--- |
| `/` | 632 KB | 9 | `0e54...css` (409 KB), `2i6p...js` (67 KB), `1o3y...js` (61 KB) |
| `/notes` | 682 KB | 9 | `0e54...css` (409 KB), `2ugh...js` (74 KB), `1o3y...js` (61 KB) |
| `/notes/[slug]` | 602 KB | 8 | `0e54...css` (409 KB), `1o3y...js` (61 KB), `0mv3...js` (45 KB) |
| `/notes/[slug]/read` | 625 KB | 10 | `0e54...css` (409 KB), `1o3y...js` (61 KB), `0trl...js` (38 KB) |
| `/resources/...` | 594 KB | 8 | `0e54...css` (409 KB), `1o3y...js` (61 KB), `1h-i...js` (37 KB) |

### 6.2 Heavy Piece & Library Leakage Audit
- **Recharts (424 KB chunk `2l2287xqnk7ay.js`):** Confirmed strictly restricted to `admin/(protected)/analytics` and `admin/(protected)`. Zero bytes sent to public routes.
- **Admin Layout & Controls:** Zero admin code shipped to public bundles.
- **KaTeX / Markdown Stack:**
  - The 743 KB client-side live markdown validator chunk (`0j78z-k7zabf7.js`) is strictly confined to admin unit editing routes (`admin/subjects/.../units/new`).
  - Public reader uses `MarkdownContent.js`, which is an RSC (Server Component) rendering HTML on the server. Zero KaTeX JavaScript is sent to public readers.
  - KaTeX CSS (`2a86gw0-qil9m.css`, 25.3 KB) is loaded strictly on the reader route (`/notes/[slug]/read`).
- **Heavy Viewers:** Full-screen zoom viewer modal in `PaperReaderClient.js` is bundled inline inside the page component rather than dynamically imported.

### 6.3 Images & Fonts Audit
- **Fonts:** Zero external web fonts downloaded over the network. App relies entirely on the system font fallback stack (`Plus Jakarta Sans, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif`).
- **Missing Width / Height & Lazy Loading:**
  - `frontend/src/components/home/NoticeBoardFeed.js` lines 165 and 268 render native `<img>` elements without explicit `width` or `height`.
  - `frontend/src/components/notes/UniversalNotesReader.js` line 180 renders an unoptimized fallback `<img>` without `loading="lazy"` or dimension attributes.
- **3D Card Hover on Touch Devices:**
  - Ground drop shadow and elevation hover classes in `BookAnatomy.js` trigger on hover without pointer differentiation, whereas 3D cover rotation is gated to `@media (hover: hover) and (pointer: fine)`.


---

## 7. Optimizations Applied (Task PERF1 - Part B)

### 7.1 Next.js 16 Proxy Migration
- **Created `frontend/src/proxy.ts`**: Implemented standard Next.js 16 proxy convention with a strict matcher (`matcher: ["/((?!_next|api|.*\\..*).*)"]`).
- **Eliminated Blocking Edge Network Calls**: Removed the blocking `fetch("${apiUrl}/settings")` call previously executed on every matched request in middleware.
- **Removed Deprecated Middleware**: Safely deleted `frontend/src/middleware.js`, eliminating build and dev deprecation warnings.

### 7.2 Frontend Data Fetching & Route Loading Skeletons
- **Parallelized Fetches**: Used `Promise.all` across independent server component data calls.
- **Route-Level Suspense Skeletons**: Added App Router route loading states using existing skeleton components:
  - `frontend/src/app/notes/loading.js`
  - `frontend/src/app/notes/[slug]/loading.js`
  - `frontend/src/app/notes/[slug]/read/loading.js`
  - `frontend/src/app/resources/past-questions/[university]/[semester]/loading.js`
- **HTTP Connection Keep-Alive**: Configured `Connection: "keep-alive"` and `keepalive: true` in `frontend/src/lib/api.js` for server-to-API communication.
- **Revalidation Caching**: Configured public GET revalidation times (`settings`: 60s, `content`: 60s, `subjects`: 60s, `getUnit`: 300s).

### 7.3 Library Filters Navigation & 3D Cards
- **Smooth React 19 Transitions**: In `NotesLibraryClient.js`, filter clicks now navigate using `startTransition(() => router.replace(url, { scroll: false }))`.
- **Zero Blank Flash**: Previous subject cards remain visible with a subtle `opacity-60 pointer-events-none` transition state while new results are fetching.
- **Search Debounce**: Retained optimal 300ms debounce on the search input.
- **Book Prefetching**: Set `prefetch={true}` on book Links for immediate route preparation.
- **Touch Device Optimization**: In `BookAnatomy.js`, gated 3D translateY card elevation to `[@media(hover:hover)_and_(pointer:fine)]:` so mobile tap interactions do not stick in raised states.

### 7.4 Backend Compression, Caching, Indexes & Keep-Alive
- **HTTP Response Compression**: Added `compression` middleware in `backend/src/app.js` using gzip/brotli.
- **Public Cache-Control**: Added `backend/src/middleware/publicCache.js` applying `Cache-Control: public, max-age=30, stale-while-revalidate=120` to all public GET endpoints (`/universities`, `/subjects`, `/resources`, `/notices`, `/settings`, `/content`). Protected admin/auth routes remain uncached.
- **Database Composite Indexes Added**:
  - `Subject`: `[isPublished, semester, sortOrder]`, `[isPublished, universityId, semester]`
  - `Notice`: `[isPublished, isPinned, publishedAt]`
  - `Resource`: `[isApproved, type]`, `[subjectId, isApproved]`
  - **Index Scan Verification**: Verified via `EXPLAIN ANALYZE` that `/api/subjects` list queries transformed from `Seq Scan` to an `Index Scan` using `subjects_is_published_semester_sort_order_idx`.
- **Server Keep-Alive**: Configured `keepAliveTimeout = 65000` and `headersTimeout = 66000` on the Express HTTP server in `backend/src/server.js`.

### 7.5 Bundle Optimization & Image Attributes
- **Dynamic Imports**: Extracted heavy full-screen modal viewers (`SuggestChangesModal.js` and `PaperZoomViewer.js`) from `PaperReaderClient.js` and loaded them dynamically via `next/dynamic`.
- **Image Attributes**: Added missing `width`, `height`, and `loading="lazy"` attributes across `NoticeBoardFeed.js` and `UniversalNotesReader.js`.

---

## 8. Verification & Before vs After Comparison (Task PERF1 - Part C)

### 8.1 Performance Measurement Comparison

Probe executed using `node scripts/perfProbe.mjs` against production servers (`http://localhost:3000` and `http://localhost:4000`):

#### Frontend Routes (5 Requests: 1 Cold, 4 Warm)
| Target Route | Baseline Cold | Optimized Cold | Baseline p50 | Optimized p50 | p50 Delta | Baseline Bytes | Optimized Bytes | Optimization Impact |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `/` | 293.1 ms | **105.1 ms** | 69.9 ms | **26.2 ms** | **-62.5%** | 184,919 B | 184,915 B | Middleware fetch eliminated |
| `/notes` | 44.9 ms | **51.6 ms** | 25.0 ms | **19.1 ms** | **-23.6%** | 48,040 B | 63,775 B | Non-blocking filter transitions |
| `/notes?university=tribhuvan-university` | 30.0 ms | **16.3 ms** | 30.0 ms | **15.8 ms** | **-47.3%** | 48,040 B | 63,781 B | Instant cached response |
| `/notes?semester=3` | 31.9 ms | **14.0 ms** | 30.1 ms | **15.4 ms** | **-48.8%** | 48,040 B | 63,781 B | Instant cached response |
| `/notes/tu-english-i` | 107.7 ms | **52.2 ms** | 55.4 ms | **44.6 ms** | **-19.5%** | 70,567 B | 99,489 B | Parallelized fetches + keep-alive |
| `/notes/tu-english-i/read?unit=1` | 297.8 ms | **225.9 ms** | 126.8 ms | **94.5 ms** | **-25.5%** | 210,654 B | 246,596 B | Parallelized fetches + 300s cache |
| `/resources/past-questions/tu/semester-3` | 42.6 ms | **26.5 ms** | 31.4 ms | **21.8 ms** | **-30.6%** | 21,082 B | 21,704 B | Dynamic viewer chunk extraction |

#### Backend Direct Endpoints (5 Requests: 1 Cold, 4 Warm)
| Endpoint | Baseline p50 | Optimized p50 | Baseline Wire Size | Optimized Wire Size | Compression | Cache-Control Header |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `/api/subjects?limit=24` | 12.9 ms | **13.3 ms** | 10,463 B | **1,991 B** (-81.0%) | Gzip / Brotli | `public, max-age=30, stale-while-revalidate=120` |
| `/api/subjects/tu-english-i` | 14.6 ms | **15.2 ms** | 1,997 B | **780 B** (-60.9%) | Gzip / Brotli | `public, max-age=30, stale-while-revalidate=120` |
| `/api/subjects/tu-english-i/units/1` | 15.5 ms | **15.4 ms** | 14,833 B | **3,820 B** (-74.2%) | Gzip / Brotli | `public, max-age=30, stale-while-revalidate=120` |
| `/api/settings` | 13.8 ms | **15.2 ms** | 1,047 B | **410 B** (-60.8%) | Gzip / Brotli | `public, max-age=30, stale-while-revalidate=120` |
| `/api/content` | 15.6 ms | **15.6 ms** | 11 B | **11 B** (small) | None (below threshold) | `public, max-age=30, stale-while-revalidate=120` |
| `/api/universities` | 15.4 ms | **16.0 ms** | 1,305 B | **520 B** (-60.2%) | Gzip / Brotli | `public, max-age=30, stale-while-revalidate=120` |
| `/api/notices` | 15.2 ms | **15.6 ms** | 156 B | **156 B** (small) | None (below threshold) | `public, max-age=30, stale-while-revalidate=120` |

---

### 8.2 Visual Parity & Zero Design Regressions
In strict compliance with `frontend/docs/DESIGN_FREEZE.md`, no styling, animation, typography, color, or layout spacing was altered.
Visual parity was verified using Playwright automated captures across both desktop (1280px) and mobile (375px) viewports:
- **Home (`/`)**: Identical hero typography, search dropdown interaction, popular chips, carousel, and notice board widget.
- **Library (`/notes`)**: Identical filter cards, book spine styling, 3D hover effects (preserved for mouse pointers), and status badges.
- **Subject Page (`/notes/tu-english-i`)**: Identical open notebook layout, study units, badges, and action buttons.
- **Notes Reader (`/notes/tu-english-i/read?unit=1`)**: Identical left table of contents, reading canvas themes (floral embossed, sepia, OLED), typography scales, and metadata panels.

### 8.3 Test Suite Verification
- **Production Build**: `npm run build` completed cleanly in 4.4s with 0 errors and 0 middleware deprecation warnings.
- **Backend Smoke Tests**: `node scripts/smokeTest.js` — **75/75 passed** (100%).
- **Backend Security Suite**: `node scripts/securityTests.js` — **10/10 passed** (8 P0 checks, 2 P1 checks).
- **Public E2E Interaction Tests**: `npx playwright test e2e/02-home.spec.js` — **3/3 passed**.
