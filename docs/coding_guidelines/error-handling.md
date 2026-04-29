# Error Handling Standards

## 1. Backend: Global Exception Filter
- NestJS must use a custom `AllExceptionsFilter` (or extend `HttpExceptionFilter`) to catch and format all errors uniformly.
- Standard API Error Response Format:
  ```json
  {
    "statusCode": 400,
    "timestamp": "2026-04-29T10:00:00Z",
    "path": "/api/courses",
    "message": "Title is required."
  }
  ```

## 2. Frontend: API Client & Toasts
- Axios interceptors MUST catch API errors globally.
- If a 401 response is received, the interceptor must trigger a logout and redirect to `/login`.
- If a generic error occurs (400 or 500), display a toast notification using `sonner` or shadcn's `use-toast`.
  
## 3. Frontend: Try-Catch blocks
- When executing mutations or API calls in components, wrap them in `try/catch` and use `finally` to disable loading states.
- Always display the error message extracted from the API response to the user.
