# BBA Easy Notes — Frontend Connection Rules

Standing rules for all frontend integration tasks (all tasks must also follow `frontend/docs/DESIGN_FREEZE.md`):

1. **Backend & Environment:** The backend (`../backend`) is read-only. Never open or print any `.env` file. Environment variables: `API_URL` (server side), `NEXT_PUBLIC_API_URL` (browser), and `SITE_URL`; all default to local values. Keep `.env.example` updated with placeholders only; real values belong in `.env.local`.
2. **Single API Layer & No Mock Fallbacks:** All public API calls go only through `src/lib/api.js`. All admin and auth API calls under `/admin` go only through `src/lib/adminApi.js` (with server-side cookie forwarding via `src/lib/adminServer.js`). NEVER fall back to mock data when the API fails: show `ErrorState`, or `EmptyState` when a list is empty. Never show invented content.
3. **Untrusted Content & Safe Media:** Treat all API text as untrusted: render it as plain text (never `dangerouslySetInnerHTML`), except Markdown unit content, which is rendered only through the sanitized renderer (Task F4). Links and images must be `http://` or `https://` only. External links must use `target="_blank"` and `rel="noopener noreferrer"`. Use a standard `<img>` with `alt` text and `loading="lazy"` for API images.
4. **URL Validation & Encoding:** Validate and encode every value placed in a URL:
   - Slugs: `^[a-z0-9]+(?:-[a-z0-9]+)*$`
   - Positive integers for IDs, `unitNumber`, `page`, `limit`
   - Semester: integer `1` to `8`
5. **Preserve Design & Architecture:** Keep the existing visual design, animations, and component structure. Change only data sources and what each task specifies. Do not convert components between Server and Client unless necessary. Fetch on the server in pages and pass data as props to client components where possible.
6. **Features Without a Backend:** Remove fake counters, likes, comments, shares, stories, and unread badges. Practice tests and login show `"Coming soon"`.
7. **Dependencies:** Install no packages unless the task explicitly names them.
8. **Build & Cleanup:** After each task, run `npm run build` and fix errors. Do not delete the mock data files until Task F5. Report the files changed.
9. **UI States:** Every list or page must handle loading, empty, and error states.
