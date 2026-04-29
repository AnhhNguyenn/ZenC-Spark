# Performance Optimization (CPU, RAM, Speed)

## 1. Backend Optimization (NestJS & MongoDB)
- **Use `.lean()` for Reads**: When fetching data that won't be modified (e.g., getting a list of courses), append `.lean()` to Mongoose queries. It returns plain JS objects instead of heavy Mongoose Documents, saving massive amounts of RAM and CPU.
- **Database Indexing**: Ensure all queried fields (`courseId`, `teacherId`, `status`) have proper indexes in MongoDB to keep query times under 10ms.
- **Pagination & Limit**: NEVER return all records at once. Always implement pagination (offset/limit or cursor-based) for endpoints like `/questions` or `/users`.
- **N+1 Query Problem**: Avoid fetching relations in a loop. Use MongoDB aggregation or `.populate()` efficiently.
- **Connection Pooling**: Re-use MongoDB connections (handled automatically by `@nestjs/mongoose` but keep an eye on pool size).

## 2. Frontend Optimization (Next.js 15)
- **Server Components (RSC)**: Keep components as Server Components by default to send less JavaScript to the client (saves user RAM and CPU).
- **Image Optimization**: Always use `next/image` (`<Image />`) for automatic WebP conversion, resizing, and lazy loading. Never use raw `<img>` tags for large banners.
- **Lazy Loading**: Use `next/dynamic` to lazy-load heavy client components (like charts, rich text editors, or complex tables) so they don't block the initial page load.
- **Memoization**: Use `useMemo` and `useCallback` for expensive calculations or functions passed as props to avoid unnecessary React re-renders (saves CPU).
- **Memory Leaks**: Always clean up event listeners and intervals (like the Exam Timer countdown) inside the `useEffect` return function to prevent memory bloat on the client's browser.
