# Zustand State Management

## 1. Store Structure
- Create focused, single-responsibility stores (e.g., `auth-store.ts`, `exam-store.ts`).
- Keep actions alongside the state they mutate within the store.

## 2. Example Store
```typescript
import { create } from 'zustand';

interface AuthState {
  user: any | null;
  token: string | null;
  setAuth: (user: any, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  setAuth: (user, token) => set({ user, token }),
  logout: () => set({ user: null, token: null }),
}));
```

## 3. Persistence
- Use Zustand's `persist` middleware sparingly, only for data that must survive page reloads (like JWT tokens or theme preferences).
- Avoid putting large objects (like full exam questions arrays) into persisted local storage.
