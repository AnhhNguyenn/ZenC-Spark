# Clean Code Practices

## 1. Naming Conventions
- **Variables & Functions**: Use `camelCase` and descriptive names (e.g., `getUserById`, `hasActiveSubscription`). Avoid abbreviations.
- **Classes & Interfaces**: Use `PascalCase` (e.g., `UserService`, `CreateExamDto`).
- **Constants**: Use `UPPER_SNAKE_CASE` (e.g., `MAX_EXAM_DURATION`).

## 2. Functions & Methods
- **Single Responsibility Principle (SRP)**: A function should do exactly one thing. If it's doing multiple things, break it down.
- **Guard Clauses (Early Returns)**: Avoid deep nesting by returning early.
  ```typescript
  // ❌ Bad
  function processExam(exam) {
    if (exam) {
      if (!exam.isExpired) {
        // do something
      }
    }
  }

  // ✅ Good
  function processExam(exam) {
    if (!exam) return;
    if (exam.isExpired) return;
    // do something
  }
  ```

## 3. DRY (Don't Repeat Yourself) & KISS (Keep It Simple, Stupid)
- Extract repeated logic into shared utility functions or Base Services.
- Avoid over-engineering. Write the simplest code that solves the problem efficiently.

## 4. Comments & Documentation
- Code should be self-documenting. Use comments only to explain *why* something is done, not *what* is being done.
