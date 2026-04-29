# ZenC-Spark — System Architecture Document

> **Version:** 1.0 | **Status:** Draft — Awaiting Review
> **Stack:** Next.js 15 · NestJS · MongoDB · JWT RBAC

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTS                              │
│   Student Web App ─── Teacher Dashboard ─── Admin Panel     │
│              (Next.js 15 — Port 3000)                       │
└──────────────────────────┬──────────────────────────────────┘
                           │  REST API (JSON)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    API GATEWAY / BACKEND                     │
│                  (NestJS — Port 3001)                        │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐  │
│  │ Auth     │ │ Users    │ │ Courses  │ │ Questions     │  │
│  │ Module   │ │ Module   │ │ Module   │ │ Module        │  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                    │
│  │ Exams    │ │ Results  │ │ Documents│                    │
│  │ Module   │ │ Module   │ │ Module   │                    │
│  └──────────┘ └──────────┘ └──────────┘                    │
└──────────────────────────┬──────────────────────────────────┘
                           │  Mongoose ODM
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                      MongoDB (Local)                        │
│   Collections: users, courses, questions, exams, results,  │
│                documents, draft_answers                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Directory Structure

### 2.1 Frontend (`frontend/`)

```
frontend/
├── public/
│   ├── favicon.ico
│   └── images/
├── src/
│   ├── app/                          # Next.js 15 App Router
│   │   ├── layout.tsx                # Root layout (fonts, providers)
│   │   ├── page.tsx                  # Homepage (/)
│   │   ├── globals.css
│   │   ├── (auth)/                   # Auth route group
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (student)/                # Student route group
│   │   │   ├── courses/page.tsx              # Browse courses
│   │   │   ├── courses/[courseId]/page.tsx    # Course detail
│   │   │   ├── exams/[examId]/page.tsx       # Exam execution
│   │   │   ├── exams/[examId]/result/page.tsx
│   │   │   ├── documents/page.tsx
│   │   │   └── profile/page.tsx
│   │   ├── (teacher)/                # Teacher route group
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── questions/page.tsx            # CRUD questions
│   │   │   ├── questions/[id]/page.tsx
│   │   │   ├── exams/page.tsx                # CRUD exams
│   │   │   ├── exams/[id]/page.tsx
│   │   │   └── results/page.tsx              # View student results
│   │   └── (admin)/                  # Admin route group
│   │       ├── dashboard/page.tsx
│   │       ├── users/page.tsx
│   │       ├── courses/page.tsx
│   │       └── settings/page.tsx
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Footer.tsx
│   │   ├── exam/
│   │   │   ├── ExamTimer.tsx         # Countdown timer
│   │   │   ├── QuestionCard.tsx
│   │   │   ├── QuestionNav.tsx       # Question navigation panel
│   │   │   └── AutoSaveIndicator.tsx
│   │   ├── course/
│   │   │   ├── CourseCard.tsx
│   │   │   └── CourseList.tsx
│   │   └── common/
│   │       ├── LoadingSpinner.tsx
│   │       ├── ConfirmDialog.tsx
│   │       └── RoleBadge.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useExamTimer.ts
│   │   ├── useAutoSave.ts           # 30-second autosave logic
│   │   └── useApi.ts
│   ├── lib/
│   │   ├── api-client.ts            # Axios/fetch wrapper
│   │   ├── utils.ts
│   │   └── constants.ts
│   ├── stores/
│   │   ├── auth-store.ts            # Zustand — auth state
│   │   └── exam-store.ts            # Zustand — exam session state
│   ├── types/
│   │   └── index.ts                  # Shared TypeScript interfaces
│   └── middleware.ts                 # Next.js middleware (route guards)
├── components.json                   # shadcn/ui config
├── tailwind.config.ts
├── tsconfig.json
├── next.config.ts
├── package.json
└── .env.local                        # NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 2.2 Backend (`backend/`)

```
backend/
├── src/
│   ├── main.ts                       # Bootstrap, port 3001, CORS
│   ├── app.module.ts                 # Root module
│   ├── common/
│   │   ├── decorators/
│   │   │   └── roles.decorator.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── interceptors/
│   │   │   └── transform.interceptor.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── pipes/
│   │   │   └── validation.pipe.ts
│   │   ├── enums/
│   │   │   └── role.enum.ts          # student | teacher | admin
│   │   └── dto/
│   │       └── pagination.dto.ts
│   ├── config/
│   │   └── database.config.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   └── jwt.strategy.ts
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       └── register.dto.ts
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── schemas/
│   │   │   │   └── user.schema.ts
│   │   │   └── dto/
│   │   │       ├── create-user.dto.ts
│   │   │       └── update-user.dto.ts
│   │   ├── courses/
│   │   │   ├── courses.module.ts
│   │   │   ├── courses.controller.ts
│   │   │   ├── courses.service.ts
│   │   │   ├── schemas/
│   │   │   │   └── course.schema.ts
│   │   │   └── dto/
│   │   │       ├── create-course.dto.ts
│   │   │       └── update-course.dto.ts
│   │   ├── questions/
│   │   │   ├── questions.module.ts
│   │   │   ├── questions.controller.ts
│   │   │   ├── questions.service.ts
│   │   │   ├── schemas/
│   │   │   │   └── question.schema.ts
│   │   │   └── dto/
│   │   │       ├── create-question.dto.ts
│   │   │       └── update-question.dto.ts
│   │   ├── exams/
│   │   │   ├── exams.module.ts
│   │   │   ├── exams.controller.ts
│   │   │   ├── exams.service.ts
│   │   │   ├── schemas/
│   │   │   │   └── exam.schema.ts
│   │   │   └── dto/
│   │   │       ├── create-exam.dto.ts
│   │   │       ├── update-exam.dto.ts
│   │   │       ├── submit-exam.dto.ts
│   │   │       └── save-draft.dto.ts
│   │   ├── results/
│   │   │   ├── results.module.ts
│   │   │   ├── results.controller.ts
│   │   │   ├── results.service.ts
│   │   │   └── schemas/
│   │   │       └── result.schema.ts
│   │   └── documents/
│   │       ├── documents.module.ts
│   │       ├── documents.controller.ts
│   │       ├── documents.service.ts
│   │       ├── schemas/
│   │       │   └── document.schema.ts
│   │       └── dto/
│   │           └── upload-document.dto.ts
│   └── grading/
│       ├── grading.module.ts
│       └── grading.service.ts        # Core grading engine
├── test/
│   └── app.e2e-spec.ts
├── tsconfig.json
├── nest-cli.json
├── package.json
└── .env                              # PORT=3001, MONGO_URI, JWT_SECRET
```

---

## 3. MongoDB Schemas

### 3.1 User

| **Field Name**   | **Type**   | **Constraints/Notes**                |
| :--------------- | :--------- | :----------------------------------- |
| `fullName`       | `String`   | Required                             |
| `email`          | `String`   | Required, Unique                     |
| `password`       | `String`   | Required (bcrypt hashed)             |
| `roleId`         | `ObjectId` | Required, ref `Role`                 |
| `managedCategories`| `[String]` | Array of categories teacher manages  |
| `avatar`         | `String`   | Optional URL                         |
| `isActive`       | `Boolean`  | Default: `true`                      |

#### 3.8 Role Schema
Stores dynamic RBAC permissions.
| **Field Name**   | **Type**   | **Constraints/Notes**                |
| :--------------- | :--------- | :----------------------------------- |
| `name`           | `String`   | Required, Unique (e.g. 'admin', 'teacher') |
| `permissions`    | `[String]` | Array of permissions (e.g. `COURSE_CREATE`) |
| `description`    | `String`   | Optional                             |
| `createdAt`    | `Date`     | Auto (timestamps)                    |
| `updatedAt`    | `Date`     | Auto (timestamps)                    |

### 3.2 Course

| Field          | Type         | Constraints                        |
|----------------|--------------|------------------------------------|
| `_id`          | `ObjectId`   | Auto-generated                     |
| `title`        | `String`     | Required, unique                   |
| `description`  | `String`     | Optional                           |
| `thumbnail`    | `String`     | Optional, URL                      |
| `teacherId`    | `ObjectId`   | Ref → `User`, required             |
| `category`     | `String`     | Optional                           |
| `isPublished`  | `Boolean`    | Default: `false`                   |
| `createdAt`    | `Date`       | Auto                               |
| `updatedAt`    | `Date`       | Auto                               |

### 3.3 Question

| Field            | Type         | Constraints                          |
|------------------|--------------|--------------------------------------|
| `_id`            | `ObjectId`   | Auto-generated                       |
| `courseId`        | `ObjectId`   | Ref → `Course`, required             |
| `teacherId`      | `ObjectId`   | Ref → `User`, required               |
| `content`        | `String`     | Required (the question text)         |
| `mediaUrl`       | `String`     | Optional, URL to image/media for visual questions (e.g., "Look at the image and answer...") |
| `options`        | `[Object]`   | Array of `{ label: String, text: String }`, min 2, max 6 |
| `correctAnswer`  | `String`     | Required, must match one option label |
| `explanation`    | `String`     | Optional                             |
| `difficulty`     | `String`     | Enum: `easy`, `medium`, `hard`       |
| `tags`           | `[String]`   | Optional                             |
| `createdAt`      | `Date`       | Auto                                 |
| `updatedAt`      | `Date`       | Auto                                 |

### 3.4 Exam

| Field            | Type         | Constraints                          |
|------------------|--------------|--------------------------------------|
| `_id`            | `ObjectId`   | Auto-generated                       |
| `title`          | `String`     | Required                             |
| `courseId`        | `ObjectId`   | Ref → `Course`, required             |
| `teacherId`      | `ObjectId`   | Ref → `User`, required               |
| `questionIds`    | `[ObjectId]` | Ref → `Question[]`, min 1            |
| `duration`       | `Number`     | Required, minutes (e.g., 30, 60, 90) |
| `maxAttempts`    | `Number`     | Default: `1`                         |
| `shuffleQuestions` | `Boolean`  | Default: `false`                     |
| `isPublished`    | `Boolean`    | Default: `false`                     |
| `startTime`      | `Date`       | Optional (scheduled exam)            |
| `endTime`        | `Date`       | Optional (exam window close)         |
| `createdAt`      | `Date`       | Auto                                 |
| `updatedAt`      | `Date`       | Auto                                 |

### 3.5 Result

| Field            | Type         | Constraints                          |
|------------------|--------------|--------------------------------------|
| `_id`            | `ObjectId`   | Auto-generated                       |
| `examId`         | `ObjectId`   | Ref → `Exam`, required               |
| `studentId`      | `ObjectId`   | Ref → `User`, required               |
| `answers`        | `[Object]`   | `{ questionId: ObjectId, selectedAnswer: String }` |
| `score`          | `Number`     | Computed by backend grading engine   |
| `totalQuestions`  | `Number`    | Snapshot at grading time             |
| `correctCount`   | `Number`     | Computed                             |
| `percentage`     | `Number`     | Computed (`correctCount / totalQuestions * 100`) |
| `timeTaken`      | `Number`     | Seconds spent                        |
| `status`         | `String`     | Enum: `in_progress`, `submitted`, `graded` |
| `submitType`     | `String`     | Enum: `manual`, `auto_timeout`, `system_forced`. Tracks how the exam was submitted: by student, by client timer expiry, or by server CronJob |
| `startedAt`      | `Date`       | Timestamp when student started the exam (used by CronJob to detect expired sessions) |
| `submittedAt`    | `Date`       | Timestamp of final submission        |
| `createdAt`      | `Date`       | Auto                                 |
| `updatedAt`      | `Date`       | Auto                                 |

### 3.6 DraftAnswer (Autosave Collection)

| Field            | Type         | Constraints                          |
|------------------|--------------|--------------------------------------|
| `_id`            | `ObjectId`   | Auto-generated                       |
| `examId`         | `ObjectId`   | Ref → `Exam`, required               |
| `studentId`      | `ObjectId`   | Ref → `User`, required               |
| `answers`        | `[Object]`   | `{ questionId: ObjectId, selectedAnswer: String }` |
| `lastSavedAt`    | `Date`       | Updated every autosave tick          |
| Compound Index   |              | `{ examId, studentId }` — unique     |

### 3.7 Document

| Field          | Type         | Constraints                          |
|----------------|--------------|--------------------------------------|
| `_id`          | `ObjectId`   | Auto-generated                       |
| `title`        | `String`     | Required                             |
| `courseId`      | `ObjectId`   | Ref → `Course`, optional             |
| `uploadedBy`   | `ObjectId`   | Ref → `User`, required               |
| `fileUrl`      | `String`     | Required                             |
| `fileType`     | `String`     | Enum: `pdf`, `doc`, `ppt`, `other`   |
| `fileSize`     | `Number`     | Bytes                                |
| `createdAt`    | `Date`       | Auto                                 |

---

## 4. Core REST API Endpoints

> All endpoints prefixed with `/api`. Auth required unless marked 🔓 (public).

### 4.1 Auth (`/api/auth`)

| Method | Endpoint          | Access  | Description                |
|--------|-------------------|---------|----------------------------|
| POST   | `/register`       | 🔓      | Create student account     |
| POST   | `/login`          | 🔓      | Returns JWT access token   |
| GET    | `/me`             | All     | Get current user profile   |
| POST   | `/refresh`        | All     | Refresh JWT token          |

### 4.2 Users (`/api/users`)

| Method | Endpoint          | Access  | Description                 |
|--------|-------------------|---------|-----------------------------|
| GET    | `/`               | Admin   | List all users (paginated)  |
| GET    | `/:id`            | Admin   | Get user by ID              |
| PATCH  | `/:id`            | Admin   | Update user (role, status)  |
| DELETE | `/:id`            | Admin   | Soft-delete / deactivate    |

### 4.3 Courses (`/api/courses`)

| Method | Endpoint          | Access          | Description                  |
|--------|-------------------|-----------------|------------------------------|
| GET    | `/`               | All             | List published courses       |
| GET    | `/:id`            | All             | Get course detail            |
| POST   | `/`               | Teacher, Admin  | Create course                |
| PATCH  | `/:id`            | Teacher (owner) | Update course                |
| DELETE | `/:id`            | Teacher (owner), Admin | Delete course         |

### 4.4 Questions (`/api/questions`)

| Method | Endpoint              | Access          | Description                  |
|--------|-----------------------|-----------------|------------------------------|
| GET    | `/?courseId=xxx`      | Teacher, Admin  | List questions by course     |
| GET    | `/:id`               | Teacher, Admin  | Get question detail          |
| POST   | `/`                  | Teacher         | Create question              |
| PATCH  | `/:id`               | Teacher (owner) | Update question              |
| DELETE | `/:id`               | Teacher (owner) | Delete question              |
| POST   | `/bulk`              | Teacher         | Bulk import questions (JSON) |

### 4.5 Exams (`/api/exams`)

| Method | Endpoint              | Access          | Description                  |
|--------|-----------------------|-----------------|------------------------------|
| GET    | `/?courseId=xxx`      | All             | List published exams         |
| GET    | `/:id`               | All             | Get exam detail (no answers) |
| POST   | `/`                  | Teacher         | Create exam                  |
| PATCH  | `/:id`               | Teacher (owner) | Update exam                  |
| DELETE | `/:id`               | Teacher (owner) | Delete exam                  |
| POST   | `/:id/start`         | Student         | Start exam session → returns questions (no `correctAnswer`) |
| POST   | `/:id/submit`        | Student         | Final submit → triggers grading |
| POST   | `/:id/draft`         | Student         | Autosave draft answers (every 30s) |
| GET    | `/:id/draft`         | Student         | Recover draft on reconnect   |

### 4.6 Results (`/api/results`)

| Method | Endpoint                  | Access          | Description                   |
|--------|---------------------------|-----------------|-------------------------------|
| GET    | `/my`                     | Student         | List own results              |
| GET    | `/:id`                    | Student (owner), Teacher | Get detailed result  |
| GET    | `/?examId=xxx`            | Teacher, Admin  | List all results for an exam  |
| GET    | `/stats/?courseId=xxx`    | Teacher, Admin  | Aggregated stats              |

### 4.7 Documents (`/api/documents`)

| Method | Endpoint          | Access          | Description                  |
|--------|-------------------|-----------------|------------------------------|
| GET    | `/`               | All             | List documents               |
| GET    | `/:id/download`   | All             | Download file                |
| POST   | `/`               | Teacher, Admin  | Upload document              |
| DELETE | `/:id`            | Teacher (owner), Admin | Delete document       |

---

## 5. Authentication & Authorization Flow

```
1. Client sends POST /api/auth/login { email, password }
2. Backend validates → returns { accessToken, user }
3. Client stores token in memory (Zustand) + httpOnly cookie
4. Every request: Authorization: Bearer <token>
5. JwtAuthGuard validates token → extracts userId + role
6. RolesGuard checks @Roles('teacher') decorator against user.role
7. If unauthorized → 403 Forbidden
```

---

## 6. Core Engine — Exam Execution Flow

```
Student clicks "Start Exam"
       │
       ▼
POST /api/exams/:id/start
       │  Backend: validates attempts, creates Result (status: in_progress)
       │  Returns: questions (WITHOUT correctAnswer), exam duration, resultId
       ▼
┌─────────────────────────────────┐
│  CLIENT EXAM SESSION            │
│                                 │
│  ┌───────────┐  ┌────────────┐  │
│  │ Countdown │  │ AutoSave   │  │
│  │ Timer     │  │ (30s loop) │  │
│  │ (client)  │  │ POST /draft│  │
│  └───────────┘  └────────────┘  │
│                                 │
│  Student selects answers...     │
└────────────────┬────────────────┘
                 │
        Student clicks "Submit"
        OR Timer reaches 0 → auto-submit
                 │
                 ▼
       POST /api/exams/:id/submit
                 │
                 ▼
       ┌─────────────────────┐
       │  BACKEND GRADING    │
       │  GradingService     │
       │  - Compare answers  │
       │  - Calculate score  │
       │  - Update Result    │
       │  - Delete draft     │
       └─────────┬───────────┘
                 │
                 ▼
       Return Result { score, percentage, details }
```

---

## 7. Environment Variables

### Frontend (`.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Backend (`.env`)
```
PORT=3001
MONGO_URI=mongodb://localhost:27017/zenc-spark
JWT_SECRET=<random-256-bit-secret>
JWT_EXPIRATION=1d
```
