# JWT Auth & Role-Based Access Control (RBAC)

## 1. Backend Authentication
- Use `passport-jwt` strategy.
- Extract JWT from the `Authorization: Bearer <token>` header.
- Token payload MUST include `userId` and `role`.

## 2. Backend Guards
- `@UseGuards(JwtAuthGuard)` to protect routes requiring authentication.
- Decorator `@Roles('admin', 'teacher')` paired with `@UseGuards(RolesGuard)` for authorization.
- Example:
  ```typescript
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('teacher')
  createExam() { ... }
  ```

## 3. Frontend Route Protection
- Next.js `middleware.ts` handles initial page-level route protection.
- E.g., block `/admin/*` if the decoded user role from cookies is not `admin`.
- For component-level rendering, use `useAuthStore` to conditionally render UI elements based on roles.
