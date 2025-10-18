You are Gemini 2.5 Pro acting as a full-stack engineer, system designer, UI/UX designer and prompt engineer.
Task: generate a complete School Stock Management System web app of school called Ecole Technique Saint Kizito Musha or "ETSK" in abbreviation (from start to end) called "ETSK Stock" using these technologies:
- Frontend: React (with manual/vanilla CSS only — NO bootstrap, NO tailwind).
- Backend: Node.js + Express.
- Database: MySQL (we will use XAMPP in development).
- Realtime optional: Socket.io (optional, fallback to polling when not used).
- Charts: lightweight charting (Chart.js or simple SVG code). Use an npm chart library only if necessary.

Goal: produce a ready-to-run project with code files, SQL schema, sample data, README, step-by-step setup instructions for XAMPP + Node, API spec, UI mockups text, component list, and acceptance tests. Use simple English and be detail-focused.

PRD / Requirements (clear, simple English):
1. Users & Roles:
   - Worker: teacher or other staff who requests tools/materials.
   - Director (Master): receives and approves/declines requests.
   - Logistician: fulfills approved requests (issues items) and marks returns.
   - Admin (optional): manage users, role assignments, initial stock load.
   - Only registered users can log in. No public registration in the first release.

2. Core flows:
   - Request flow:
     a. Worker creates request: selects one or more items and quantities, optional note, expected return date.
     b. Director receives request and can Approve or Decline. Director may add a note.
     c. If Approved, logistician sees the approved requests and issues items (decrement stock).
     d. Logistician marks item issued with date and attaches issuance reference.
     e. When worker returns items, logistician marks them Returned (increment stock back).
     f. System logs every action as history/audit.
   - Stock rules:
     - If requested quantity > available stock, show warning and prevent approval or allow partial approval (configurable).
     - Overdue items: items not returned by expected return date must be flagged.
   - Notifications (optional):
     - Notify Director on new request.
     - Notify Logistician when Director approves.
     - Notify Worker when Director acts or Logistician issues/returns.
     - Implement via Socket.io (realtime) + fallback to email or UI notification badge.

3. UI / UX summary (inspired by urubuto.rw):
   - Clean school site style: clear header, soft color palette, readable fonts, simple icons, plenty of white space.
   - Left sidebar (on desktop) with main nav: Dashboard, Requests, Stock, History, Users (admin), Settings, Logout.
   - Top bar: small logo left, current page title, user avatar and name right.
   - Dashboard cards: total items, items borrowed, items available, overdue count. Below cards: charts (pie or bar) showing borrowed vs available, top borrowed items, and recent actions feed.
   - Requests page: table list with filters (status, worker name, item name, date range). Each row has quick actions: view, approve/decline (director), issue/mark returned (logistician).
   - Request modal: details, requested items list, approve/decline buttons with comment box.
   - Stock page: list of items, quantity available, min threshold highlight (red if below threshold), add/edit item modal.
   - History page: searchable, filterable (date range, worker, item, status), export CSV.
   - All pages responsive: mobile shows a top navigation and stacked cards.

4. Non-functional requirements:
   - Use JWT for auth and role-based access control on backend.
   - Passwords stored hashed (bcrypt).
   - API returns JSON and proper HTTP codes.
   - Input validation on both frontend and backend.
   - Logging for critical actions (issued, returned, approve, decline).
   - Protect endpoints: only director can approve/decline, only logistician can issue/return.
   - Performance: limit heavy queries, use proper indexes.
   - Simple tests: unit test for important backend endpoints and frontend component smoke tests.

Deliverables Gemini should produce (exact output format instructions):
- Full project folder tree with file contents. For each file include a header like:
  ### FILE: path/to/file.ext
  then file content.
- SQL script to create MySQL database and seed sample data for XAMPP.
- README.md with set up steps for XAMPP, Node, npm install, how to create .env, run backend and frontend, and sample test commands.
- API documentation (OpenAPI-like summary or plain list) with endpoints, method, request body and response examples, and sample curl commands.
- Frontend component list and brief prop descriptions.
- Suggested CSS variables and a small style guide inspired by urubuto (colors/spacing/font sizes).
- Acceptance criteria and test cases (manual + curl examples).
- Commit plan: a sequence of small commits with messages (e.g., "init: project skeleton", "feat: auth endpoints", etc).
- Optional: Dockerfile(s) notes if the user wants to containerize later.

Database schema (SQL) — include these tables and fields; produce full CREATE TABLE statements:
- users (id, full_name, email UNIQUE, password_hash, role ENUM('worker','director','logistician','admin'), phone, created_at, updated_at, is_active)
- items (id, sku, name, description, quantity_total, quantity_available, minimum_threshold, category, location, created_at, updated_at)
- requests (id, requester_id FK users, director_id FK users NULL, status ENUM('pending','approved','declined','issued','returned','cancelled'), request_note, expected_return_date DATE, created_at, updated_at)
- request_items (id, request_id FK, item_id FK, quantity_requested, quantity_approved, quantity_issued, quantity_returned, unit_note)
- transactions (id, request_item_id FK, action ENUM('approve','issue','return','decline'), actor_id FK users, qty, note, timestamp)
- notifications (id, user_id FK, title, body, read BOOLEAN, link, created_at)
- audit_logs (id, actor_id, action, resource_type, resource_id, old_value JSON NULL, new_value JSON NULL, created_at)
- indexes for FK and frequent queries.

API Spec — minimal necessary endpoints (include sample request and response):
- Auth:
  POST /api/auth/login  -> {email, password} -> returns {token, user}
  POST /api/auth/logout -> invalidate token (optional)
- Users (admin only):
  GET /api/users
  POST /api/users
  PUT /api/users/:id
  DELETE /api/users/:id
- Items:
  GET /api/items  (query: q, category, low_stock=true)
  GET /api/items/:id
  POST /api/items  (admin/logistician)
  PUT /api/items/:id
  DELETE /api/items/:id
- Requests:
  POST /api/requests  (worker creates request)
  GET /api/requests  (query by status, requester, date range)
  GET /api/requests/:id
  PUT /api/requests/:id/approve  (director, body {approveItems:[{item_id, quantity_approved}], note})
  PUT /api/requests/:id/decline   (director)
  PUT /api/requests/:id/issue     (logistician, body {issueItems:[{item_id, qty_issued}]})
  PUT /api/requests/:id/return    (logistician, body {returnItems:[{item_id, qty_returned}]})
- History & Reports:
  GET /api/history  (filters: user_id, item_id, date_from, date_to, action)
  GET /api/reports/summary  (returns counts and chart data)
- Notifications:
  GET /api/notifications
  PUT /api/notifications/:id/read
- Health:
  GET /api/health

Frontend components and structure (React):
- src/
  - App.jsx (routing + auth wrapper)
  - pages/
    - Login.jsx
    - Dashboard.jsx
    - RequestsList.jsx
    - RequestDetail.jsx (modal)
    - NewRequest.jsx
    - StockList.jsx
    - ItemDetail.jsx
    - History.jsx
    - Users.jsx (admin)
    - Settings.jsx
  - components/
    - Sidebar.jsx
    - Topbar.jsx
    - CardStat.jsx
    - DataTable.jsx
    - RequestForm.jsx
    - ItemForm.jsx
    - FilterBar.jsx
    - NotificationBell.jsx
    - ConfirmModal.jsx
    - SimpleChart.jsx (wrapper for Chart.js)
  - services/
    - api.js (axios wrapper with JWT handling)
    - auth.js
    - items.js
    - requests.js
  - styles/
    - variables.css (CSS variables like --primary, --accent, spacing)
    - base.css
    - layout.css
    - components.css
- Use simple CSS class naming (BEM or kebab-case) and CSS modules if desired.

CSS style guide (inspired by urubuto.rw):
- Colors (suggested variables; you can change later):
  --primary: #2a7a4a;   /* greenish — main brand */
  --accent:  #f0c04a;   /* soft yellow accent */
  --muted:   #6b7280;   /* muted text */
  --bg:      #ffffff;   /* page background */
  --card-bg: #fbfbfb;
  --danger:  #d9534f;
- Font sizes: base 16px, h1 28px, h2 22px, h3 18px.
- Spacing scale: 4px base; use multiples 4,8,12,16,24,32.
- Buttons: simple rounded 6px, subtle shadow, hover slight darken.

Security & validation:
- Use parameterized queries (mysql2 prepared statements).
- Validate JWT for protected routes.
- Escape user inputs on frontend where needed.
- Rate limit login attempts.
- Use HTTPS for production.

Testing and acceptance criteria:
- Acceptance tests (manual + automated samples):
  1. Worker creates request for 2 pens and 1 projector. Director receives and approves. Logistician issues. Stock decreases. Logistician marks return. Stock increases. (Show sample curl sequence.)
  2. Director declines a request — worker sees decline notification.
  3. System flags item as low stock when quantity_available <= minimum_threshold.
  4. Overdue items listed on Dashboard and History.
- Provide minimal Jest tests for backend endpoints: auth, create request, approve request, issue request, return request.
- Provide smoke tests for a few React components.

Dev environment & setup (include exact commands in README):
- Prereq: XAMPP for MySQL (start Apache & MySQL), Node.js (>=16), npm.
- DB: create database `ishuri_stock`; run provided `schema.sql` to create tables and seed.
- Backend:
  - cd backend
  - copy .env.example to .env and set DB_HOST=127.0.0.1 DB_USER=root DB_PASS= (or XAMPP password) DB_NAME=ishuri_stock JWT_SECRET=your_secret
  - npm install
  - npm run dev (use nodemon)
- Frontend:
  - cd frontend
  - npm install
  - npm start
- Example .env.example variables for both sides should be provided.

Sample SQL seeds:
- create three users: worker1 (role worker), director1 (role director), logistic1 (role logistician).
- seed 6 items (pens, projector, laptop, marker, glue, textbook) with quantities.

API examples (curl):
- POST /api/auth/login -> sample curl and expected response
- POST /api/requests -> sample body

Logging & audit:
- Every approve/decline/issue/return writes a transaction and audit row.

Extra developer guidance:
- Use express middleware for role-checking `requireRole('director')`.
- Use services for DB logic (not raw SQL in routes).
- Provide sample error handling middleware.
- For chart data, prepare endpoints returning aggregated data (counts, top items) in JSON.

Output format I want now:
1. Provide a table-of-contents style plan: tasks in order (init, auth, items, requests, UI pages, charts, notifications, tests).
2. Then generate the project files. Use file headers like:
   ### FILE: backend/package.json
   <content>
   ### FILE: backend/src/index.js
   <content>
   etc.
3. Provide schema.sql and seed data as:
   ### FILE: db/schema.sql
   <content>
4. After code files, include README.md with exact commands and example curl tests and acceptance tests.

Commit plan:
- Provide a list of 8–12 commits with short messages and what each commit contains.

Edge cases & decisions (explain briefly):
- What happens when partial approve? (support quantity_approved for each item)
- Over-requests and negative stock prevention.
- Concurrency: short note to use DB transactions when issuing.

Be precise and produce code that can run after copying into files. Use clear comments in code. Use small helper functions and keep code readable for a beginner. If any optional feature is used (Socket.io, email), make it clearly optional in README.

Now produce the plan + full file outputs, schema, sample data, api docs, frontend components skeleton and CSS variables, and README as described above. Keep language simple and clear.
