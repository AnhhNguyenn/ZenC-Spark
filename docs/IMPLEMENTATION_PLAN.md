# ZenC-Spark — Implementation Plan

> **10 Sequential Tasks** | Estimated Total: ~60–80 hours
> Each task builds on the previous. Do NOT skip ahead.

---

## Task 1: Project Scaffolding & DevOps Setup

**Goal:** Initialize both projects, install dependencies, verify "hello world" runs on correct ports.

### Sub-steps
1. **Backend:** Run `npx -y @nestjs/cli new backend --package-manager npm --skip-git` in project root.
2. **Frontend:** Run `npx -y create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --use-npm` in project root.
3. Install shadcn/ui in `frontend/` — run `npx shadcn@latest init`.
4. Install backend core deps: `mongoose`, `@nestjs/mongoose`, `@nestjs/passport`, `passport`, `passport-jwt`, `@nestjs/jwt`, `bcryptjs`, `class-validator`, `class-transformer`.
5. Install frontend deps: `zustand`, `axios`.
6. Configure backend `main.ts`: set port `3001`, enable CORS for `localhost:3000`, apply global `ValidationPipe`.
7. Create `.env` files for both projects (see ARCHITECTURE.md §7).
8. Create root-level `README.md` with run instructions.
9. Add `.gitignore` covering `node_modules`, `.env`, `.next`, `dist`.

### Definition of Done
- `npm run dev` in `frontend/` → Next.js on `http://localhost:3000` ✅
- `npm run start:dev` in `backend/` → NestJS on `http://localhost:3001` ✅
- Both apps respond with default pages/health endpoint.

---

## Task 2: Database Schemas & MongoDB Connection

**Goal:** Define all Mongoose schemas and verify DB connection.

### Sub-steps
1. Configure `MongooseModule.forRoot()` in `app.module.ts` using env variable.
2. Create schema files for all 7 collections (see ARCHITECTURE.md §3):
   - `user.schema.ts` — with bcrypt password hashing pre-save hook.
   - `course.schema.ts` — with `teacherId` ref.
   - `question.schema.ts` — with embedded options array.
   - `exam.schema.ts` — with `questionIds` ref array.
   - `result.schema.ts` — with compound index `{ examId, studentId }`.
   - `draft-answer.schema.ts` — with unique compound index `{ examId, studentId }`.
   - `document.schema.ts`.
3. Register all schemas in their respective modules.
4. Verify via MongoDB Compass or `mongosh`: collections are created on first write.

### Definition of Done
- All 7 schemas compile without errors ✅
- Backend connects to MongoDB on startup (logs: "MongoDB connected") ✅
- Test: insert a dummy user via service, verify it appears in DB ✅

---

## Task 3: Authentication & Authorization System

**Goal:** Full JWT auth flow with role-based guards.

### Sub-steps
1. Implement `AuthModule` with `AuthService` and `AuthController`.
2. **POST /api/auth/register**: Validate DTO, hash password, create user, return JWT.
3. **POST /api/auth/login**: Validate credentials, return `{ accessToken, user }`.
4. **GET /api/auth/me**: Return current user from JWT payload.
5. Implement `JwtStrategy` (passport-jwt) extracting token from `Authorization: Bearer`.
6. Create `JwtAuthGuard` (global or per-route).
7. Create `RolesGuard` + `@Roles()` decorator for RBAC.
8. Create `role.enum.ts`: `student`, `teacher`, `admin`.
9. Seed an admin user on first startup (if none exists).
10. Test all auth endpoints with Postman/Thunder Client.

### Definition of Done
- Register → Login → Access protected route works end-to-end ✅
- Wrong role → 403 Forbidden ✅
- Expired token → 401 Unauthorized ✅
- Admin seed runs on empty DB ✅

---

## Task 4: Backend CRUD — Courses, Questions, Documents

**Goal:** Complete CRUD for content management modules.

### Sub-steps
1. **Courses Module:**
   - Implement `CoursesService` with create, findAll (paginated), findOne, update, delete.
   - Controller with route guards: Teacher+ can create/update, Admin can delete any.
   - DTO validation with `class-validator`.
2. **Questions Module:**
   - CRUD with `courseId` filter.
   - Bulk import endpoint (POST `/api/questions/bulk` accepts JSON array).
   - Validate `correctAnswer` exists in `options` array.
3. **Documents Module:**
   - File upload using NestJS `FileInterceptor` + `multer`.
   - Store files in `uploads/` directory (local storage for MVP).
   - Download endpoint streams file.
4. Add pagination DTO (`page`, `limit`, `search`) reusable across modules.

### Definition of Done
- All CRUD endpoints respond correctly (test with HTTP client) ✅
- Validation errors return 400 with descriptive messages ✅
- Pagination works: `?page=1&limit=10` ✅
- File upload/download works for PDF ✅

---

## Task 5: Backend Core Engine — Exams, Grading, Autosave

**Goal:** Implement the exam lifecycle: start → autosave → submit → grade.

### Sub-steps
1. **Exams Module CRUD:** Create, list (by course), update, delete, publish/unpublish.
2. **POST /api/exams/:id/start:**
   - Validate: is exam published? is student within attempt limit?
   - Create `Result` doc with `status: 'in_progress'`.
   - Return questions **without `correctAnswer`** + `duration` + `resultId`.
   - If `shuffleQuestions` is true, randomize question order.
3. **POST /api/exams/:id/draft (Autosave):**
   - Upsert `DraftAnswer` doc using compound index.
   - Update `lastSavedAt` timestamp.
   - Return `{ saved: true, lastSavedAt }`.
4. **GET /api/exams/:id/draft (Recovery):**
   - Return saved draft if exists, else empty.
5. **POST /api/exams/:id/submit:**
   - Validate: result exists and is `in_progress`.
   - Prevent double-submit.
   - Call `GradingService.grade(examId, answers)`.
   - Delete corresponding `DraftAnswer`.
   - Return graded `Result`.
6. **GradingService:**
   - Fetch exam with populated questions.
   - Loop through answers, compare `selectedAnswer` with `correctAnswer`.
   - Calculate `score`, `correctCount`, `percentage`.
   - Update `Result` with `status: 'graded'`.
   - Set `submitType` on the Result (`manual` | `auto_timeout` | `system_forced`).
7. **Abandoned Exam CronJob (Critical Edge Case):**
   - Install `@nestjs/schedule` and register `ScheduleModule.forRoot()` in `AppModule`.
   - Create `ExamCleanupTask` (or add to `ExamsService`) with `@Cron('*/5 * * * *')` — runs every 5 minutes.
   - **Logic:** Query `Result` collection for all documents where `status === 'in_progress'` AND `startedAt + exam.duration < now()`.
   - For each expired result: pull the latest `DraftAnswer` (if exists), feed it to `GradingService.grade()`, set `submitType: 'system_forced'`, delete the draft.
   - If no `DraftAnswer` exists, grade with empty answers (score = 0).
   - Log each auto-graded result for audit trail.
   - **Why:** If a student closes the browser and never returns, the client timer never fires `POST /submit`. Without this CronJob, the `Result` stays `in_progress` forever.

### Definition of Done
- Full flow: start → autosave × N → submit → get result works ✅
- Grading is 100% server-side (no score calculation on client) ✅
- Draft recovery after simulated disconnect works ✅
- Double-submit returns error ✅
- Attempt limit enforced ✅
- CronJob auto-grades abandoned exams after duration expires ✅
- `submitType` correctly set to `manual`, `auto_timeout`, or `system_forced` ✅

---

## Task 6: Frontend — Auth Pages & Global Layout

**Goal:** Login, Register pages + auth state management + route protection.

### Sub-steps
1. **Zustand Auth Store:** `user`, `token`, `login()`, `logout()`, `register()`, hydrate from cookie.
2. **API Client:** Axios instance with base URL, token interceptor, error handler.
3. **Login Page** (`/login`): Email + password form, validation, redirect on success.
4. **Register Page** (`/register`): fullName + email + password + confirm password.
5. **Root Layout:** Global header with navigation, user avatar dropdown, role-aware menu items.
6. **Next.js Middleware** (`middleware.ts`): Redirect unauthenticated users to `/login`.
7. **Sidebar Component:** For Teacher/Admin dashboards with shadcn navigation menu.
8. Style all pages with Tailwind CSS — modern, clean design per the UI mockup.

### Definition of Done
- Login → redirect to dashboard based on role ✅
- Register → auto-login → redirect ✅
- Unauthenticated access → redirect to login ✅
- Responsive layout (mobile-friendly sidebar collapse) ✅

---

## Task 7: Frontend — Student Experience (Browse, Exam, Result)

**Goal:** Complete student-facing UI with exam execution engine.

### Sub-steps
1. **Homepage** (`/`): Hero section, featured courses grid, stats counters (matches mockup).
2. **Courses Page** (`/courses`): Grid of `CourseCard` components, search/filter.
3. **Course Detail** (`/courses/[id]`): Description, list of published exams.
4. **Exam Execution Page** (`/exams/[id]`):
   - Call `POST /start` on mount → load questions into `exam-store`.
   - **ExamTimer component:** Client-side countdown from `duration`, auto-submit at 0.
   - **QuestionCard:** Display question + radio options, track selected answer.
   - **QuestionNav:** Panel showing all question numbers, colored by answered/unanswered.
   - **useAutoSave hook:** Every 30 seconds, POST draft to backend. Show `AutoSaveIndicator` (✓ Saved / ⟳ Saving...).
   - **Draft Recovery:** On mount, check for existing draft → restore answers.
   - **Submit Confirmation:** Modal dialog before final submit.
5. **Result Page** (`/exams/[id]/result`): Score display (circular progress), correct/incorrect breakdown, question review with explanations.
6. **Documents Page** (`/documents`): List with download links.

### Definition of Done
- Student can browse → select → execute → submit → view result ✅
- Timer counts down accurately and auto-submits at 0 ✅
- Autosave fires every 30s (visible indicator) ✅
- Refreshing mid-exam recovers draft answers ✅
- Result page shows score with question-by-question review ✅

---

## Task 8: Frontend — Teacher Dashboard

**Goal:** Full content management interface for teachers.

### Sub-steps
1. **Teacher Dashboard** (`/teacher/dashboard`): Stats overview — total courses, questions, exams, recent activity.
2. **Questions Management** (`/teacher/questions`):
   - DataTable (shadcn) with search, filter by course, pagination.
   - Create/Edit question form with dynamic options (add/remove option fields).
   - Bulk import via JSON file upload.
3. **Exams Management** (`/teacher/exams`):
   - Create exam: select course → pick questions (checkbox multi-select) → set duration/options.
   - Exam detail: view assigned questions, toggle publish.
4. **Results View** (`/teacher/results`):
   - Table of student results per exam.
   - Score distribution chart (simple bar chart or shadcn chart).
   - Export results as CSV.

### Definition of Done
- Teacher can create course → add questions → build exam → publish ✅
- Teacher can view all student results for their exams ✅
- All forms validate before submission ✅
- Tables support search, sort, pagination ✅

---

## Task 9: Frontend — Admin Panel

**Goal:** System-wide management interface.

### Sub-steps
1. **Admin Dashboard** (`/admin/dashboard`): System stats — total users, courses, exams, results. Summary cards with icons.
2. **User Management** (`/admin/users`):
   - DataTable of all users with role badges.
   - Change user role (dropdown).
   - Activate/deactivate user.
   - Search by name/email.
3. **Course Management** (`/admin/courses`): View all courses, delete any, toggle publish.
4. **System Settings** (`/admin/settings`): Placeholder for future config (exam defaults, site title, etc.).

### Definition of Done
- Admin can list, search, and manage all users ✅
- Admin can change roles and deactivate accounts ✅
- Admin dashboard shows accurate aggregate stats ✅
- All admin routes are protected (non-admin → 403 redirect) ✅

---

## Task 10: Polish, Testing & Deployment Prep

**Goal:** Hardening, error handling, responsive design, performance.

### Sub-steps
1. **Error Handling:**
   - Backend: Global exception filter with consistent error response format.
   - Frontend: Toast notifications for errors (shadcn `Sonner` or `Toast`).
   - API client: Handle 401 (auto-logout), 403 (redirect), 500 (generic error).
2. **Loading States:** Add skeleton loaders (shadcn `Skeleton`) for all data-fetching pages.
3. **Responsive Design:** Test and fix all pages at mobile (375px), tablet (768px), desktop (1280px).
4. **Security Hardening:**
   - Rate limiting on auth endpoints (`@nestjs/throttler`).
   - Helmet middleware for HTTP headers.
   - Input sanitization.
5. **Performance:**
   - Add MongoDB indexes for frequent queries (`courseId` on questions, `examId+studentId` on results).
   - Lazy-load heavy components.
6. **E2E Smoke Test:**
   - Register student → Login → Browse course → Start exam → Answer → Submit → View result.
   - Register teacher → Create course → Add questions → Create exam → Publish.
   - Admin login → View users → Change role.
7. **Documentation:** Update `README.md` with full setup instructions, environment variables, and API docs link.

### Definition of Done
- All 3 user flows (student, teacher, admin) work end-to-end without errors ✅
- No console errors in browser ✅
- Responsive on all breakpoints ✅
- Rate limiting active on auth routes ✅
- README has complete setup guide ✅

---

## Dependency Graph

```
Task 1 (Scaffold)
  └── Task 2 (Schemas)
       └── Task 3 (Auth)
            ├── Task 4 (CRUD Backend)
            │    └── Task 5 (Core Engine)
            │         └── Task 7 (Student UI)
            │              └── Task 8 (Teacher UI)
            │                   └── Task 9 (Admin UI)
            └── Task 6 (Auth UI + Layout)
                 └── Task 7 (Student UI)

Task 10 (Polish) ← runs after Tasks 7, 8, 9
```

---

## Quick Reference — Run Commands

| Action               | Command                                      |
|----------------------|----------------------------------------------|
| Start Backend        | `cd backend && npm run start:dev`            |
| Start Frontend       | `cd frontend && npm run dev`                 |
| Start MongoDB        | `mongod` (or via Docker/Windows Service)     |
| Run Backend Tests    | `cd backend && npm run test`                 |
| Build Frontend       | `cd frontend && npm run build`               |
