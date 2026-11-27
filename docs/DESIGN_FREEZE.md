# Design Freeze

1. Do not change the markup structure, class names, styles, animations, spacing, fonts, colors, or behavior of any existing public page or component. This includes the 3D book cards (NotesCard), BookSpineFilter, the /notes layout, the hero, the universities marquee, the study resources carousel, the notice board, the header, the footer, the subject page, and the reader.
2. Allowed changes only: connecting data, removing fake numbers and unbacked claims, the small "Coming soon" labels already agreed, and brand-new files and pages built from existing patterns.
3. Before editing an existing component, read it and make the smallest possible diff.
4. After every task run `git diff --stat` and report any file touched outside the task's scope.
5. If a request seems to require a visual change, stop and ask instead of doing it.

## Approved refresh
Additionally allowed:
- Restyling the Resources dropdown with modern micro-interactions, entrance animation, hairline borders, and keyboard accessibility.
- Changing header navigation items as specified in Task UX1 (remove standalone Results from top navigation, add Community item linking to /community, add Support us heart icon button linking to /support with heartbeat animation and mobile menu alignment).
- Redesigning the Results page and creating new pages in later tasks.
Everything else stays frozen.
