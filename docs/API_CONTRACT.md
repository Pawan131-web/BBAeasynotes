# BBA Easy Notes — Frontend API Contract

Base URL:
- **Server-side (RSC / Server Components):** `process.env.API_URL` (default `http://localhost:4000/api`)
- **Browser (Client Components):** `process.env.NEXT_PUBLIC_API_URL` (default `http://localhost:4000/api`)

## Response Envelopes

- **Success:** `{ "data": ..., "meta"?: { ... } }`
- **Error:** `{ "error": "message" }` with HTTP status `400`, `404`, `429`, or `503` (or `500` on unexpected server error).

---

## Public Endpoints

### 1. List Universities

`GET /api/universities`

**Success `200`**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Tribhuvan University",
      "shortName": "TU",
      "slug": "tribhuvan-university",
      "logoUrl": "https://example.com/tu.png",
      "description": "Faculty of Management",
      "type": "university",
      "subjectCount": 12
    }
  ]
}
```

Fields: `id`, `name`, `shortName`, `slug`, `logoUrl`, `description`, `type`, `subjectCount`.

---

### 2. List Subjects

`GET /api/subjects?university=<slug>&semester=<1-8>&domain=&search=&sort=<recommended|files|title>&page=&limit=`

**Query parameters**
- `university` — university slug (`^[a-z0-9]+(?:-[a-z0-9]+)*$`)
- `semester` — integer `1` to `8`
- `domain` — subject domain string
- `search` — search text (max 100 chars)
- `sort` — `recommended` | `files` | `title`
- `page` — positive integer (default `1`)
- `limit` — positive integer `1` to `50` (default `20`)

**Success `200`**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Principles of Management",
      "slug": "principles-of-management",
      "semester": 1,
      "domain": "Management",
      "courseCode": "MGT 201",
      "creditHours": 3,
      "description": "Core first-semester management course.",
      "coverImageUrl": "https://example.com/cover.png",
      "university": {
        "name": "Tribhuvan University",
        "shortName": "TU",
        "slug": "tribhuvan-university"
      },
      "unitCount": 6,
      "resourceCount": 4
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42
  }
}
```

---

### 3. Subject Detail

`GET /api/subjects/:slug`

**Path parameters**
- `slug` — subject slug (`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

**Success `200`**
```json
{
  "data": {
    "id": 1,
    "name": "Principles of Management",
    "slug": "principles-of-management",
    "semester": 1,
    "domain": "Management",
    "courseCode": "MGT 201",
    "creditHours": 3,
    "internalMarks": 40,
    "boardMarks": 60,
    "description": "Core first-semester management course.",
    "coverImageUrl": "https://example.com/cover.png",
    "university": {
      "name": "Tribhuvan University",
      "shortName": "TU",
      "slug": "tribhuvan-university"
    },
    "units": [
      {
        "id": 10,
        "unitNumber": 1,
        "title": "Introduction to Management",
        "summary": "Overview of management concepts."
      }
    ],
    "resources": [
      {
        "id": 20,
        "type": "past_paper",
        "title": "TU 2025 Board Questions",
        "url": "https://example.com/2025.pdf",
        "year": 2025,
        "sharedBy": "Student Name"
      }
    ]
  }
}
```

Notes:
- `resources[].type` is one of: `syllabus`, `past_paper`, `model_paper`, `student_note`.
- `units` returned here have **no** `content` field.

---

### 4. Unit Detail (Reader)

`GET /api/subjects/:slug/units/:unitNumber`

**Path parameters**
- `slug` — subject slug (`^[a-z0-9]+(?:-[a-z0-9]+)*$`)
- `unitNumber` — positive integer (`>= 1`)

**Success `200`**
```json
{
  "data": {
    "id": 10,
    "unitNumber": 1,
    "title": "Introduction to Management",
    "summary": "Overview of management concepts.",
    "content": "# Unit 1\n\nMarkdown notes content...",
    "previousUnitNumber": null,
    "nextUnitNumber": 2,
    "subject": {
      "name": "Principles of Management",
      "slug": "principles-of-management"
    }
  }
}
```

---

### 5. List Notices

`GET /api/notices?type=<notice|story>&limit=`

**Query parameters**
- `type` — optional: `notice` | `story`
- `limit` — optional positive integer (`1` to `30`)

**Success `200`**
```json
{
  "data": [
    {
      "id": 1,
      "title": "TU BBA Exam Routine 2026",
      "body": "Examinations begin next month.",
      "imageUrl": "https://example.com/routine.png",
      "videoUrl": null,
      "type": "notice",
      "isPinned": true,
      "publishedAt": "2026-11-18T08:00:00.000Z"
    }
  ]
}
```

---

### 6. Submit Contact or Post Request Message

`POST /api/messages`

**Request body**
```json
{
  "type": "request",
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "message": "Please publish the TU BBA Semester 4 exam routine.",
  "website": ""
}
```

Validation:
- `type`: `"contact"` or `"request"`
- `name`: 2 to 80 characters
- `email`: valid email address (max 120 characters)
- `message`: 10 to 2000 characters
- `website`: hidden honeypot field, always empty string `""` for real users

**Responses**
- `201`: `{ "data": { "id": 1 } }`
- `400`: `{ "error": "Validation failed" }` (invalid body fields)
- `429`: `{ "error": "Too many messages. Please try again later." }` (rate limited)
- `503`: `{ "error": "..." }` (service unavailable)
