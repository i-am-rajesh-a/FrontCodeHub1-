# plan.md

## 1) Objectives
- Deliver a LeetCode-style front-end practice MVP: Monaco (HTML/CSS/JS), live sandboxed preview, console capture, deterministic test runner, problems browser, submissions, leaderboard, badges, streaks.
- Keep execution safe: sandboxed iframe (allow-scripts only), CSP in srcdoc, JS loop protection, backend sanitization, bcrypt, JWT expiry.
- Seed initial content: ~15–20 problems + 10+ badges.

## 2) Implementation Steps

### Phase 1 — Core POC (isolation, prove the hardest workflow)
**Goal:** Prove Monaco → sandboxed iframe srcdoc → console capture → test evaluation (dom/output/style) via postMessage works reliably.

**Build (single-page React POC, no backend/auth):**
- Monaco editor with 3 tabs (html/css/js) + debounce rebuild.
- Iframe runner:
  - Generate `srcdoc` with injected CSS + user HTML + wrapped user JS.
  - Add CSP meta (block network by default; allow inline styles/scripts as needed).
  - `sandbox="allow-scripts"` only.
- Console capture in iframe:
  - Monkeypatch `console.log/warn/error` to `postMessage` to parent.
- Test runner in parent:
  - Send `RUN_TESTS` message with test cases.
  - In iframe, run assertions against DOM and computed styles; return structured results.
- Infinite loop protection:
  - Wrap JS using a simple watchdog (timestamp + instruction counter) and abort with error if exceeded.
- Bootstrap/Tailwind support:
  - Optional CDN `<link>` injection toggles in `srcdoc`.

**Websearch checkpoints (best practices):**
- Iframe sandbox + postMessage patterns, CSP for srcdoc, safe console bridging, JS loop protection patterns.

**Exit criteria:**
- 5 sample tests (dom/output/style) pass deterministically.
- Console panel shows logs/errors from iframe.
- Infinite loop snippet is detected and stops without freezing the app.

**Phase 1 user stories (minimum 5):**
1. As a user, I can type HTML/CSS/JS and see the preview update automatically.
2. As a user, I can view console logs/errors produced by my JS.
3. As a user, I can run tests and see which assertions passed/failed.
4. As a user, I can enable Tailwind or Bootstrap in the preview environment.
5. As a user, I can’t accidentally freeze the page with an infinite loop.

---

### Phase 2 — V1 App Development (MVP end-to-end)
**Goal:** Turn the proven POC into a full app with problems, submissions, profiles, leaderboard, badges.

**Backend (FastAPI + Motor + MongoDB):**
- Project setup: settings, logging, CORS, request validation.
- Auth (JWT email/password):
  - Register/login/me; bcrypt hashing; token expiry + refresh strategy (simple re-login ok for MVP).
- Core APIs (all `/api`):
  - Problems list w/ filters (difficulty, tag, search), problem detail.
  - Submissions create + user submission history.
  - Leaderboard (top N by points).
  - Profile (public) + badges list.
- Data layer:
  - Collections: users, problems, submissions, badges.
  - Indexes: users.email unique, submissions(user_id, created_at), problems(difficulty,tags,text).
- Seed scripts:
  - Insert 15–20 problems + starter code + test cases.
  - Insert 10+ badges + criteria definitions.

**Frontend (React + Tailwind + Monaco):**
- App shell: navbar, routing, auth state (JWT in memory + persisted storage).
- Pages:
  - Landing
  - Register/Login
  - Problems list (filters/search/tags)
  - Problem workspace (Monaco tabs + iframe preview + console + tests panel + submit)
  - Profile (stats, badges, submission history)
  - Leaderboard
- Workspace details:
  - Load starter code; preserve unsaved edits per problem.
  - “Run Tests” executes client-side evaluation (no server execution).
  - “Submit” posts code + results to backend; backend computes points/badges/streak updates.
- Gamification logic (backend-driven):
  - Points: awarded only on passing submission; handle first-solve bonus.
  - Streak: update on first accepted submission per day.
  - Badges: evaluate on submission acceptance (first solve, 10 easy, 5 hard, streak milestones).

**Design checkpoint:**
- Get design guidelines (layout, typography, color tokens) and apply consistently across pages.

**Phase 2 test checkpoint:**
- Run 1 full E2E pass with testing_agent_v3: register → solve seeded easy problem → submit → points/badge → leaderboard updates → profile history.

**Phase 2 user stories (minimum 5):**
1. As a user, I can register/login and remain signed in across refresh.
2. As a user, I can browse and search problems by difficulty and tags.
3. As a user, I can open a problem, edit code, run tests, and submit a solution.
4. As a user, I can see my submission history and earned points/badges on my profile.
5. As a user, I can view the global leaderboard and compare scores.

---

### Phase 3 — Hardening + UX polish (production-friendly)
**Goal:** Improve robustness, security posture, and usability without expanding scope too far.

- Security/robustness:
  - Tighten CSP defaults; ensure no `allow-same-origin` and no parent DOM access.
  - Backend input sanitization and strict Pydantic schemas.
  - Rate limit auth endpoints (basic in-memory or middleware).
- Evaluation improvements:
  - Better style assertions (computed styles, responsive checks via viewport hints).
  - Clearer failure messages + per-test points breakdown.
- UX polish:
  - Autosave drafts, reset-to-starter, keyboard shortcuts (run tests/submit).
  - Loading/empty/error states across pages.
- Observability:
  - Basic server request logs + client error boundary.

**Phase 3 test checkpoint:**
- testing_agent_v3 regression run on: auth, problems browse, workspace, submit, profile, leaderboard.

**Phase 3 user stories (minimum 5):**
1. As a user, I can understand exactly why a test failed with actionable messages.
2. As a user, my in-progress code is preserved if I navigate away and come back.
3. As a user, I can quickly run tests/submit using keyboard shortcuts.
4. As a user, I can reset my code to the starter template safely.
5. As a user, I experience consistent loading and error handling across the app.

---

### Phase 4 — Extensions (optional, after V1 is solid)
- Admin panel for creating/editing problems, tests, and badges.
- Community solutions gallery (locked until solved) + code sharing links.
- Dark/light theme toggle.
- More complex challenge types (multi-file, assets) with stricter sandboxing.

## 3) Next Actions
1. Execute Phase 1 POC build (Monaco + iframe srcdoc + postMessage test runner + console capture + loop guard).
2. Validate POC with 5 seeded tests and an infinite-loop scenario; iterate until stable.
3. Pull design guidelines from design_agent.
4. Implement Phase 2 backend APIs + seed scripts.
5. Implement Phase 2 frontend pages and connect to APIs.
6. Run testing_agent_v3 E2E; fix failures before moving to Phase 3.

## 4) Success Criteria
- Core: iframe sandbox evaluation runs reliably, reports console output, and prevents freezes.
- Product: users can register/login, browse problems, solve/run tests/submit, gain points/badges/streak, and see leaderboard/profile updates.
- Security: iframe sandbox contains user code; backend securely stores users (bcrypt) and issues expiring JWTs.
- Quality: E2E tests pass for the primary flow and key edge cases (bad credentials, failing tests, empty states).