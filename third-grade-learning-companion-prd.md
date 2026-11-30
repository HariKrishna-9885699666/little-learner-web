# Product Requirements Document: Third Grade Learning Companion

**Working title:** Little Learner  
**Document status:** Draft for product and design review  
**Version:** 1.0  
**Date:** November 26, 2026  
**Product type:** Responsive React web app, designed tablet-first

## 1. Executive summary

Little Learner is a calm, child-friendly workspace for a third-grade student to take notes, practice math, and work through problems on a digital rough-work surface. It should feel like opening a notebook and choosing what to do, rather than entering a game or a school administration system.

The app must work well on tablets with touch and stylus input, while remaining usable on phones, laptops, and desktop computers. Core learning work should be available offline after the app has loaded. A parent or guardian should be able to configure the experience and review progress without exposing the child to ads, public profiles, messaging, or unnecessary account setup.

The first release focuses on three learning tools—Notes, Math Practice, and Rough Work—plus a simple home screen, saved work, and a parent area. It is not intended to replace a teacher, a full learning-management system, or a complete curriculum.

## 2. Product vision and outcomes

### Vision

Give a child a comfortable, low-friction place to write, solve, and revisit schoolwork across the devices their family uses.

### Desired outcomes

- The child can start a note or math activity in two taps or fewer from the home screen.
- A child can comfortably complete a 10-minute practice session using touch, a stylus, or a keyboard.
- Notes and working are saved automatically and remain available after a refresh or temporary loss of connectivity.
- A parent can understand what the child practiced and where they may need help, without turning the app into a high-pressure scoring system.
- The interface remains legible, predictable, and usable on small and large screens.

## 3. Goals and non-goals

### Goals

1. Provide an inviting, age-appropriate interface for an approximately 8–9-year-old learner.
2. Support typed notes, handwriting/drawing, and mixed typed-plus-drawn work.
3. Offer configurable third-grade math practice with explanations and gentle feedback.
4. Provide a flexible rough-work canvas for calculations, diagrams, and free-form work.
5. Work across tablets, phones, laptops, and desktops with responsive layouts.
6. Save work reliably, including offline use, and clearly communicate save/sync status.
7. Give guardians simple controls for setup, activity review, and data management.
8. Keep the child experience private, safe, and free of advertising and social features.

### Non-goals for the first release

- A teacher classroom, class roster, grading, or assignment distribution system.
- Public sharing, chat, comments, leaderboards, or child-to-child interaction.
- A full learning-management system or standards-alignment reporting suite.
- Automatic handwriting recognition or AI grading of free-form work.
- Video lessons, live tutoring, or an open web browser.
- High-stakes assessment, timed tests, or punitive streaks.
- Native iOS or Android apps. The initial implementation is a responsive Progressive Web App (PWA).
- A large content marketplace or user-generated content platform.

## 4. Users and use cases

### Primary user: child learner

An elementary student who may read independently but benefits from short instructions, clear controls, large touch targets, and immediate reassurance.

**Needs**
- Start quickly without navigating complex menus.
- Write or draw in a familiar notebook-like space.
- Understand whether work has been saved.
- Receive feedback that explains how to try again.
- See progress without being shamed by mistakes.

### Secondary user: parent or guardian

An adult who sets up the app, chooses practice settings, and occasionally reviews saved work or progress.

**Needs**
- Configure grade, topics, and practice duration.
- See activity summaries and selected work.
- Manage data, export or delete it, and control access to adult settings.
- Avoid creating unnecessary accounts for a single-device family setup.

### Example jobs to be done

- “When my child has homework, let them open a blank page and write or draw their thinking.”
- “When my child wants math practice, let them pick a topic and get a few approachable questions.”
- “When the tablet is offline, let my child keep working and save the result locally.”
- “When I check in, show me what they practiced and let me review their work.”

## 5. Product principles

- **Child can act independently:** Main actions use familiar words, icons with labels, and a shallow navigation structure.
- **Mistakes are part of learning:** Feedback explains the next step and permits retry; avoid harsh red failure states.
- **Work belongs to the learner:** Autosave, undo, redo, and clear warnings protect a child’s work.
- **Quiet by default:** No ads, public scores, manipulative streaks, or unnecessary notifications.
- **Touch first, not touch only:** Every major action works with touch, stylus, mouse, and keyboard where applicable.
- **Adult controls are distinct:** Parent settings are protected from accidental edits in the child area.
- **Offline is a normal state:** The app should remain useful without a network connection and explain when anything is waiting to sync.

## 6. Platform and device requirements

### Supported device classes

| Device | Target experience | Layout behavior |
| --- | --- | --- |
| Tablet, portrait | Primary | Single-column home; large cards; full-width canvas; bottom navigation or compact side rail |
| Tablet, landscape | Primary | Two-column home or split view; canvas gets most of the available space; tools remain reachable |
| Phone | Supported | Single-column; compact navigation; canvas controls remain reachable without covering work |
| Laptop/desktop | Supported | Centered content with a useful maximum width; optional side panel for notebook list or math settings |
| Stylus-enabled tablet | Preferred input | Low-latency strokes, palm-rejection support when browser/device APIs allow, clear pen/eraser controls |

### Responsive breakpoints

Use content-driven breakpoints, with initial design targets around 600 px and 900 px. These are starting values and may be adjusted during design validation. Avoid relying on a single fixed device size.

### Touch and input

- Core tap targets should be at least 44 × 44 CSS pixels; primary child actions should preferably be larger.
- Drawing must support touch and stylus pointer events and should not trigger page scrolling while the child is drawing on the canvas.
- Provide an obvious way to switch between draw, erase, and select/scroll modes.
- Provide keyboard access to navigation, note editing, math answers, undo/redo, and dialogs.
- Respect device rotation and browser zoom; no workflow should require one exact orientation.
- Avoid hover-only controls.

### Browser and PWA behavior

- Build as a responsive React PWA installable from supported browsers.
- Support current stable versions of Safari on iPadOS/iOS, Chrome on Android, and current desktop Chrome, Edge, and Safari, subject to validation during implementation.
- The interface must remain useful when installation is unavailable.
- Preserve user work through refreshes, browser restarts, and temporary connectivity loss.
- Show a simple offline indicator and a pending-sync state when relevant.

## 7. Information architecture and navigation

### Child area

1. **Home**
   - Greeting and optional learner avatar/icon.
   - Three primary actions: Notes, Math Practice, Rough Work.
   - Recent work list.
   - Small, non-competitive progress summary.
2. **Notes**
   - Notebook list and recent pages.
   - Create notebook, create page, rename, search, archive.
3. **Math Practice**
   - Topic selection, difficulty setting, number of questions, session.
   - Results and explanation review.
4. **Rough Work**
   - New blank canvas and saved rough-work pages.
5. **My Work**
   - Search/filter saved notes and rough-work pages.
6. **Parent Area**
   - Parent gate; profile and practice settings; progress and data controls.

Keep global navigation to five or fewer destinations. On smaller screens, use a bottom navigation bar or menu with text labels. On larger screens, use a compact side navigation rail.

### Parent gate

The first release may use a guardian-set PIN or equivalent local gate to prevent a child from accidentally entering parent settings. Do not present the gate as strong account security. If cloud accounts are introduced, use an appropriate authenticated guardian flow and keep child access separate.

## 8. Functional requirements

Priority labels: **P0** = required for MVP; **P1** = important follow-up; **P2** = later enhancement.

### 8.1 Home and learner profile

- **P0:** Show the three main activities as large, clearly labeled choices.
- **P0:** Show recent notes, math sessions, and rough-work pages with title, type, and last-edited date.
- **P0:** Offer “Continue” for the most recently opened unfinished item.
- **P0:** Allow the guardian to set the learner’s first name or nickname and grade.
- **P1:** Allow a small set of built-in avatar choices; no user-uploaded public profile image.
- **P1:** Allow multiple learner profiles behind a guardian-controlled chooser.

### 8.2 Notes and notebooks

- **P0:** Create, rename, open, archive, and delete notebooks and pages.
- **P0:** Support plain text with headings, paragraphs, lists, and simple emphasis.
- **P0:** Support handwriting/drawing on a page using the rough-work drawing tools.
- **P0:** Allow typed text and drawings to coexist on one page.
- **P0:** Autosave edits locally within a short interval and on navigation/backgrounding; display “Saved” or “Saving…”.
- **P0:** Provide undo and redo for drawing actions and basic text editing through the browser’s native behavior.
- **P0:** Confirm before deleting a notebook or page; offer undo after archive/delete when feasible.
- **P1:** Search page and notebook titles; full-text search can follow once offline indexing is designed.
- **P1:** Add simple page templates such as Blank, Lined, and Math Grid.
- **P2:** Export a notebook or page as PDF or image.

### 8.3 Math practice

- **P0:** Let a learner choose a topic before starting.
- **P0:** MVP topic set: addition, subtraction, multiplication facts, division facts, place value, and one-step word problems. Guardian settings should allow topics to be enabled or hidden.
- **P0:** Provide adjustable session length (for example, 5, 10, or 15 questions) and a gentle difficulty selector.
- **P0:** Render questions with large readable text and an accessible answer input. Support on-screen numeric keypad on touch devices and physical keyboard input.
- **P0:** Allow the learner to request a hint or view a worked explanation after attempting an answer.
- **P0:** Give feedback for correct answers and retry opportunities for incorrect answers. Do not count a retry as a failure.
- **P0:** Save session topic, questions attempted, correct answers, time started/completed, and viewed explanations.
- **P0:** End with a supportive summary: what was practiced, what went well, and a suggestion to revisit a topic when appropriate.
- **P1:** Allow guardians to configure a topic mix and maximum practice duration.
- **P1:** Generate equivalent question variants from a tested question bank or validated rules.
- **P2:** Add configurable curriculum labels by region or school program after requirements are known.

**Math content guardrails**
- Keep wording concise and age-appropriate.
- Use concrete examples in word problems and avoid culturally narrow assumptions.
- Avoid speed-based scoring by default.
- Provide accessible representations (e.g. number lines or base-ten blocks) for selected topics.
- Show a clear explanation after a mistake; do not reveal the answer without a learning prompt unless the learner asks to see the solution.
- Have a qualified educator review the question bank and explanations before release.

### 8.4 Rough-work canvas

- **P0:** Open a blank canvas quickly from Home.
- **P0:** Support freehand pen, eraser, undo, redo, clear page, and a small set of colors with sufficient contrast.
- **P0:** Offer optional paper backgrounds: blank, lined, and grid.
- **P0:** Save pages with an editable title and last-edited date.
- **P0:** Confirm before clearing a page; make undo available after clearing.
- **P0:** Allow zoom and pan without interfering with drawing, using an explicit mode or two-finger gesture.
- **P0:** Persist strokes locally as vector-like stroke data or another editable representation, not only as a flattened screenshot.
- **P1:** Add simple shapes (line, rectangle, circle) and text labels.
- **P1:** Add export/share through the device share sheet only after guardian controls are defined.
- **P2:** Add image insertion from device files, subject to storage and child-safety review.

### 8.5 Saved work and review

- **P0:** List saved items by type and most-recently-edited date.
- **P0:** Open, rename, archive, and delete saved items.
- **P0:** Keep archived work accessible from an archive view.
- **P1:** Filter by activity type and date range.
- **P1:** Provide a guardian review view with a short activity summary and links to the child’s saved work.
- **P2:** Export selected work as a printable weekly portfolio.

### 8.6 Parent settings and progress

- **P0:** Protect the parent area with a guardian gate.
- **P0:** Let the guardian set learner grade, enabled topics, and default session length.
- **P0:** Show recent activity as descriptive information, not rankings.
- **P0:** Provide “Export my data” and “Delete all local data” controls with clear confirmation.
- **P0:** Provide a short privacy explanation in plain language.
- **P1:** Add optional cross-device sync through a guardian account, if backend and privacy requirements are approved.
- **P1:** Let a guardian set a daily practice reminder locally, off by default.
- **P2:** Add caregiver/teacher read-only sharing only after consent, access, and retention requirements are defined.

### 8.7 Offline and synchronization

- **P0:** Cache the application shell and the MVP math question bank for offline use.
- **P0:** Store notes, drawings, settings, and practice records on-device using IndexedDB or an equivalent browser storage layer.
- **P0:** Indicate offline status and whether the current item is saved locally.
- **P0:** Prevent duplicate records when connectivity returns.
- **P1:** If cloud sync is added, define conflict behavior per content type. Prefer version history or an explicit conflict copy over silent overwrites.
- **P1:** Show last successful sync and items waiting to sync.
- **P0:** If browser storage is unavailable or nearly full, explain the issue and direct the guardian to export work or free space.

### 8.8 Errors and recovery

- **P0:** Use plain-language errors with a recovery action.
- **P0:** Do not show raw stack traces or technical IDs to the child.
- **P0:** Recover the last saved version after a crash or reload.
- **P0:** Explain when an action cannot be completed offline.
- **P1:** Provide an adult-facing diagnostics screen with app version and sync state, without exposing sensitive content by default.

## 9. Experience and visual design requirements

- Use a warm, uncluttered visual style with a restrained palette and strong text/background contrast.
- Use illustrations sparingly; important actions must remain clear without relying on pictures alone.
- Use readable body text, with a tablet-first baseline around 18–20 px for child-facing instructions and controls where layout allows.
- Keep instructions to one short idea per screen. Explain unfamiliar controls in context.
- Use large cards, clear headings, and generous spacing.
- Avoid excessive animation, sound, flashing, countdowns, and confetti. Any sound or motion must be optional and respect reduced-motion preferences.
- Never rely on color alone to show correct/incorrect states; pair color with text and an icon or shape.
- Use friendly, neutral language such as “Let’s try another way” and “You can check the steps.”
- Provide a persistent, understandable save state for any editable page.

## 10. Accessibility requirements

Target WCAG 2.2 AA as the design and implementation goal, with age-appropriate usability checks.

- Support keyboard navigation and visible focus for all non-canvas actions.
- Provide semantic headings, labels, button names, and error announcements.
- Maintain text contrast and usable zoom/reflow.
- Avoid time limits unless explicitly started by the learner; provide pause and exit.
- Offer a non-drawing way to complete essential tasks. Canvas content should have a title and optional text description.
- Provide reduced-motion behavior and avoid flashing content.
- Use icons with labels for child-facing core actions.
- Validate with screen-reader and keyboard testing on representative browsers.

## 11. Privacy, safety, and data handling

- The child experience must not include advertising, third-party behavioral tracking, public profiles, open messaging, or public sharing.
- Collect only information necessary to operate the app. The default single-device MVP should not require the child’s email, exact birth date, location, or school.
- Keep analytics minimal and aggregate where possible; do not include note text, drawings, or answer content in analytics events.
- Make guardian-facing privacy information understandable and easy to find.
- Provide guardian-controlled export and deletion.
- Define data retention, backup, account recovery, and sync behavior before enabling server storage.
- Use secure transport and appropriate protection for any server-held data.
- Review consent, children’s privacy, and regional legal obligations with the organization’s privacy/legal specialists before any public release or cloud account feature. This PRD describes product requirements and is not a legal determination.
- Avoid third-party services that receive child content unless they are reviewed and explicitly required.

### Suggested analytics events

Only if analytics are approved and configured with privacy review:

- `app_opened`
- `activity_started` with activity type only
- `activity_completed` with topic category and aggregate counts
- `save_failed` with error category only
- `offline_mode_entered` / `sync_completed`

Do not send notebook titles, free-text notes, drawings, exact answers, or child identifiers to analytics.

## 12. Data model (initial)

| Entity | Example fields | Notes |
| --- | --- | --- |
| LearnerProfile | id, nickname, grade, avatarKey, createdAt | Stored locally in MVP; no birth date needed |
| Notebook | id, title, createdAt, updatedAt, archivedAt | Parent/learner-owned |
| NotePage | id, notebookId, title, blocks, background, createdAt, updatedAt | Blocks can include text and stroke references |
| RoughWorkPage | id, title, strokes, background, createdAt, updatedAt | Keep strokes editable |
| MathSession | id, topic, difficulty, startedAt, completedAt, questionCount | Aggregate progress; avoid unnecessary personal data |
| MathAttempt | id, sessionId, questionRef, attemptCount, outcome, hintViewed | Exact response retention is optional and should be minimized |
| AppSettings | enabledTopics, defaultSessionLength, soundEnabled, reducedMotion | Guardian-controlled defaults |
| SyncMetadata | itemId, localVersion, remoteVersion, lastSyncedAt, syncStatus | Needed only when sync exists |

IDs should be opaque, generated locally, and not derived from identifying details. Define schema versioning and migrations before shipping persisted data.

## 13. Technical direction

### Frontend

- React with TypeScript.
- Responsive component system with semantic HTML for forms and navigation.
- PWA manifest and service worker for installability and offline application-shell caching.
- IndexedDB-backed persistence behind a repository layer so the UI is not coupled to a specific storage implementation.
- Pointer Events for unified mouse, touch, and stylus input.
- Canvas/SVG rendering for drawing; choose an approach that supports smooth strokes, undo/redo, persistence, and acceptable performance on mid-range tablets.
- Math question content separated from presentation so content can be reviewed and updated independently.

### Backend

- No backend is required for the first local-first MVP unless product decisions require sync or account recovery.
- If sync is added, use guardian accounts and explicit authorization boundaries. Define encryption, retention, deletion, backups, and conflict resolution before launch.
- Keep deployment and API contracts separate from learner content structures so the local-first version can evolve without a rewrite.

### Quality attributes

- Home screen becomes interactive promptly on a typical supported tablet connection.
- Drawing remains responsive during a normal page of handwriting; establish measured targets during prototype testing.
- Autosave should be frequent enough to protect work without causing visible input lag.
- Offline launch and core activity completion must be tested after an initial online load.
- The app should remain usable on narrow screens and at 200% zoom.

## 14. MVP scope and release plan

### MVP

1. Child home screen and one local learner profile.
2. Notes with typed text, drawing, blank/lined/grid page backgrounds, and autosave.
3. Rough-work canvas with pen, eraser, undo/redo, clear confirmation, and local save.
4. Math Practice with selected third-grade topics, adjustable session length, hints, explanations, and a supportive summary.
5. Saved work list and basic archive/delete.
6. Parent gate, basic settings, activity review, export/delete local data.
7. Responsive PWA behavior and offline access to the app shell and MVP question set.
8. Privacy, accessibility, and recovery basics described above.

### Later releases

- Optional guardian account and cross-device sync.
- Multiple learner profiles.
- More regional curriculum configurations and educator-reviewed content packs.
- PDF/printable portfolio and caregiver sharing.
- Shapes, templates, and richer note organization.
- Additional accessibility modes based on user research.

### Suggested phases

- **Discovery:** Confirm guardian expectations, device/browser mix, curriculum assumptions, and privacy constraints.
- **Prototype:** Test navigation, note entry, stylus drawing, and one math flow with children and guardians.
- **MVP build:** Implement local-first core, content review, responsive layouts, and recovery.
- **Validation:** Conduct accessibility, offline, performance, and family usability checks.
- **Pilot:** Release to a small, consented group; collect only approved, minimal feedback.
- **General release:** Proceed after content, privacy, and support readiness reviews.

## 15. Success measures

Measure product usefulness and reliability, not child worth or intelligence.

### MVP product measures

- **Task completion:** At least 90% of pilot users can start a note and a math session without adult help after onboarding.
- **Save reliability:** At least 99% of edits in test sessions are recovered after refresh or temporary offline transitions.
- **Core usability:** Most pilot learners can identify how to undo, erase, and return home.
- **Practice completion:** Track sessions completed and voluntary returns by topic; do not optimize for time spent.
- **Parent confidence:** Guardians can locate settings, review a saved item, and find delete/export controls.
- **Accessibility:** No known blocker in keyboard navigation, screen-reader labeling, zoom/reflow, and reduced-motion checks before release.

Success thresholds should be revisited after the pilot; small samples should not be treated as statistically conclusive.

## 16. Acceptance criteria for MVP

- A child can open the app on a tablet, start each core activity, and return Home without a tutorial.
- A note can include typed text and pen strokes on one page.
- A rough-work page can be drawn on, edited, and reopened after a browser restart.
- Undo and redo work for drawing actions; destructive clearing requires confirmation and is recoverable.
- A math session can be completed with touch or keyboard and includes at least one hint/explanation path.
- Incorrect answers result in supportive retry guidance, not a punitive score screen.
- Core app screens load after initial installation while offline.
- An offline edit is retained locally and clearly marked as not synced if cloud sync is later enabled.
- Parent settings are separated from child navigation and protected against accidental entry.
- Guardian can export or delete locally stored work through a clearly labeled flow.
- No child content is sent to analytics or third-party services by default.
- Layouts work in portrait and landscape on target tablets and remain functional on phone and desktop widths.

## 17. Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Stylus/canvas differences across browsers | Drawing may feel inconsistent | Prototype on representative iPad and Android tablets early; test Pointer Events, palm handling, and latency |
| Browser storage eviction or device loss | Work may be lost | Provide export, clear save status, and consider guardian-controlled backup/sync later |
| Too much complexity for the age group | Child may need constant help | Use shallow navigation, short instructions, child usability testing, and progressive disclosure |
| Math content has errors or poor explanations | Loss of trust and learning value | Educator review, content QA, and versioned question sets |
| Parent controls are easy for child to enter | Settings or deletion may be changed | Add a simple guardian gate and confirmation for destructive actions |
| Sync creates conflicting copies or privacy risk | Data loss or exposure | Keep MVP local-first; specify guardian auth, conflict rules, and retention before cloud sync |
| Screen-size and input diversity | Important controls may be inaccessible | Test across touch, stylus, mouse, keyboard, zoom, and orientation |
| Overemphasis on scores | Learner discouragement | Prefer descriptive progress, allow retries, and avoid leaderboards and streak pressure |

## 18. Open product decisions

1. Should the MVP be single-device and local-only, or is cross-device sync required at launch?
2. Which country or curriculum should define the initial third-grade math topic progression?
3. Should notebooks and rough-work pages support PDF export in the first release?
4. Is the app intended for one child per device or multiple learner profiles?
5. Should the learner’s work be protected by a guardian account, a local PIN, or both?
6. Which tablet models and browsers should be included in the first validation matrix?
7. Should math practice be fully self-directed, or should guardians be able to assign topics?
8. What retention and backup expectations do families have for locally stored work?

## 19. Assumptions

- The child is approximately 8–9 years old; reading confidence and accessibility needs vary.
- The parent/guardian is the purchaser or setup owner.
- Tablet use is the main scenario; phone and desktop support remain required.
- The MVP prioritizes privacy and works without a child account.
- Grade 3 is an initial product setting, not a claim that one country’s curriculum fits all learners.
- The product is for home practice and personal organization, not official grading.
