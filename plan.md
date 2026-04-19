# plan.md (Updated)

## 1) Objectives
- **Ship status:** FrontForge MVP (LeetCode-style front-end practice platform) is **delivered and verified**.
- Provide a fast, developer-first practice experience:
  - Monaco editor for **HTML/CSS/JS**
  - Live **sandboxed iframe** preview
  - Console capture + deterministic, automated test runner
  - Problem browser with filters/search + seeded content
  - Submissions, profile stats, leaderboard, streaks, badges
- Maintain baseline security and robustness:
  - Iframe sandbox (`allow-scripts` only)
  - Loop guard + execution timeout
  - Backend: bcrypt password hashing, JWT auth w/ expiry, input validation
- Prepare for Phase 3 hardening and feature expansion (admin tools, more content, UX polish).

## 2) Implementation Steps

### Phase 1 — Core POC (isolation, prove the hardest workflow) ✅ COMPLETE
**Goal:** Prove Monaco → sandboxed iframe `srcdoc` → console capture → postMessage test evaluation works reliably.

**Delivered:**
- Monaco editor with HTML/CSS/JS tabs
- Iframe runner via `srcdoc`
- Console bridging (iframe → parent via `postMessage`)
- Test runner (dom/style/output/simulate/consoleContains)
- Basic loop protection (loop guard + timeout)
- Tailwind/Bootstrap support via CDN injection

**Exit criteria:** ✅ Met
- Deterministic tests pass (manual verification: *Hello Heading* 2/2)
- Console panel captures logs/errors
- Infinite loop protection prevents freezing

**Phase 1 user stories (minimum 5):** ✅ Met
1. Type HTML/CSS/JS and see preview update.
2. View console logs/errors produced by JS.
3. Run tests and see pass/fail.
4. Enable Tailwind/Bootstrap (problem-driven `preview_libs`).
5. Avoid browser freeze via loop guard/timeout.

---

### Phase 2 — V1 App Development (MVP end-to-end) ✅ COMPLETE
**Goal:** Convert the proven POC into a full product with auth, problems, submissions, profiles, leaderboard, and gamification.

#### Backend (FastAPI + Motor + MongoDB) ✅ Delivered
- **Auth (JWT email/password)**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/me`
  - bcrypt hashing + JWT expiry
- **Problems**
  - `GET /api/problems` with `difficulty/tag/search` filters
  - `GET /api/problems/{id}` returns starter code + test cases
- **Submissions**
  - `POST /api/submissions` records status and awards points/streak/badges
  - `GET /api/submissions/me`
  - `GET /api/submissions/user/{user_id}`
- **Leaderboard/Profile/Badges**
  - `GET /api/leaderboard`
  - `GET /api/profile/{user_id}` (stats + badges_detail + recent_submissions)
  - `GET /api/badges`
- **Auto-seeding** on startup:
  - **16 problems** + **11 badges**
- Indexes created on startup for core collections.

#### Frontend (React + Tailwind + shadcn + Monaco) ✅ Delivered
- **Pages**
  - Landing
  - Register / Login
  - Problems browser (difficulty toggles, tags, search)
  - Workspace (3-pane resizable: Description | Editor | Preview/Console/Tests)
  - Profile (stats, badges grid, recent submissions)
  - Leaderboard
- **Workspace features**
  - Monaco tabs: HTML/CSS/JS
  - Live preview via sandboxed iframe (`sandbox="allow-scripts"`)
  - Console panel + test results panel
  - Run Tests + Submit
  - Draft persistence per-problem using `localStorage`

#### Evaluation Engine ✅ Delivered
- Sandboxed iframe `srcdoc` generator
- postMessage protocol:
  - iframe → parent: `READY`, `console`, `TEST_RESULTS`
  - parent → iframe: `RUN_TESTS`
- Assertions implemented:
  - DOM: `exists`, `hasText`, `containsText`, `hasClass`, `hasAttr`, `childCount`
  - Style: `hasStyle`, `styleContains`, `styleGreaterThan`
  - Output/behavior: `simulate` (click/type) and `consoleContains` (deferred)
- Loop guard + 2.5s execution timeout
- Optional library injection: Tailwind + Bootstrap

#### Design checkpoint ✅ Delivered
- Dark-first theme (teal/cyan primary), typography stack:
  - Space Grotesk / IBM Plex Sans / Source Code Pro
- Noise overlay + radial hero accent
- Systematic `data-testid` coverage for stable E2E testing

#### Phase 2 test checkpoint ✅ Met
- `testing_agent_v3` results:
  - **Backend: 100% (30/30 tests)**
  - **Frontend: 100% regression + E2E user story**

**Phase 2 user stories (minimum 5):** ✅ Met
1. Register/login and persist session.
2. Browse/search/filter problems.
3. Solve in workspace, run tests, and submit.
4. View profile (stats, badges, submissions).
5. View global leaderboard.

#### Fixes applied during Phase 2 (important learnings) ✅ Completed
1. **Iframe reload race:** Added a **nonce** to force `srcdoc` change on test runs.
2. **TabsContent unmount issue:** Added `forceMount` + conditional visibility so iframe/Monaco remain mounted.
3. **Toolbar responsiveness:** Ensured Run/Submit buttons always visible (flex rules + truncation).
4. **Problem load errors:** Only auto-navigate on **404**; otherwise show a retry toast.

---

### Phase 3 — Hardening + UX polish (production-friendly) ⏳ NEXT
**Goal:** Improve security posture, resilience, accessibility, and user experience while keeping scope controlled.

#### Security/robustness
- Add stricter CSP strategy for iframe `srcdoc` where feasible (current implementation is minimal).
- Add backend request validation tightening and sanitization audit.
- Add rate limiting for auth endpoints.
- Add structured logging + error monitoring hooks.

#### Evaluation improvements
- Expand assertion library (computed styles, responsive checks, richer matchers).
- Better failure UX: show selector/expected/actual with clearer formatting.
- Add per-test runtime and improved `simulate` capabilities.

#### UX polish
- Keyboard shortcuts:
  - `Ctrl/Cmd + Enter` → Run Tests
  - `Ctrl/Cmd + S` → Submit
- Autosave indicator and restore prompts.
- Better empty/loading states (already decent; formalize).
- Add workspace panel size persistence via `localStorage`.

#### Phase 3 test checkpoint
- `testing_agent_v3` regression on: auth, problems browse, workspace, run tests, submit, profile, leaderboard.

**Phase 3 user stories (minimum 5):**
1. Understand failures with actionable messages.
2. Drafts persist and restore reliably.
3. Run tests/submit quickly via keyboard.
4. Reset-to-starter is safe and discoverable.
5. Consistent loading/error states across the app.

---

### Phase 4 — Extensions (optional, after V1 is solid) 🧩 FUTURE
- Admin panel for creating/editing problems, tests, and badges.
- Solutions gallery (unlock after solving) + shareable links.
- Light theme toggle.
- Activity heatmap on profile.
- More problems (expand beyond current 16).
- Multi-file challenges and assets with stricter sandboxing.

## 3) Next Actions
1. **Phase 3 hardening sprint**: rate limiting, improved CSP posture, logging.
2. Add keyboard shortcuts + panel-size persistence.
3. Add more problems and refine test case schema.
4. Optional: introduce admin tooling for content management.
5. Run periodic `testing_agent_v3` regressions after each hardening/feature iteration.

## 4) Success Criteria
- **Core:** Iframe sandbox evaluation is deterministic, fast, and safe.
- **Product:** Users can register/login, solve problems, submit accepted solutions, earn points/badges/streaks, and compete on the leaderboard.
- **Security:** Iframe remains isolated; backend stores passwords securely and issues expiring JWTs.
- **Quality:** E2E tests pass for primary flows; regressions prevented through repeatable test runs.
- **Content:** Seeded content exists (16 problems, 11 badges) and can be expanded without architectural changes.
