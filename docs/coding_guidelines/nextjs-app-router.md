# Next.js 15 App Router Conventions

## 1. Server vs. Client Components
- By default, all components inside `app/` are Server Components.
- Use `"use client"` ONLY when necessary: 
  - State management (`useState`, `useReducer`, `useEffect`).
  - Event listeners (`onClick`, `onChange`).
  - Browser API usage (`window`, `localStorage`).
  - Custom hooks relying on state/effects.

## 2. File Routing
- `page.tsx`: The UI for a route.
- `layout.tsx`: Shared UI for a segment and its children.
- `loading.tsx`: Loading UI (Suspense boundary).
- `error.tsx`: Error UI (Error boundary) - must be a Client Component.

## 3. Data Fetching
- Favor Server Components for direct database or internal API fetching if no interaction is needed.
- For dynamic data fetching tied to user interactions, use `axios` combined with custom hooks (`useApi`) on the client side.
