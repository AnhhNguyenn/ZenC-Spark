# Security Best Practices

## 1. Backend Defense
- **Input Sanitization**: Always use `ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true` to prevent mass assignment and NoSQL injection attacks.
- **Helmet**: Use `helmet()` in NestJS to set secure HTTP headers (protects against clickjacking, sniffing).
- **Rate Limiting**: Implement `@nestjs/throttler` to prevent Brute Force and DDoS attacks, especially on `/auth` and `/submit` endpoints.
- **Password Security**: Use `bcryptjs` with a high salt round (e.g., 10 or 12). Never return passwords or hashes in API responses.

## 2. Frontend Security
- **XSS (Cross-Site Scripting)**: React inherently escapes strings, but NEVER use `dangerouslySetInnerHTML` unless strictly necessary and the HTML is sanitized using DOMPurify.
- **Tokens**: 
  - Store JWT tokens securely. If using HttpOnly cookies, ensure CSRF protection is in place.
  - If using localStorage, be aware of XSS risks. Ensure strict CSP (Content Security Policy).
- **Authorization Checks**: Never trust the client. Even if a button is hidden on the frontend for a student, the backend MUST verify the user's role before executing the action.
