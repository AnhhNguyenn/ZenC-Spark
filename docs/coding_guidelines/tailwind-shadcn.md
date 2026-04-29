# Styling: Tailwind CSS & shadcn/ui

## 1. Core Principles
- Strictly use Tailwind CSS utility classes for layout, typography, spacing, and colors.
- Avoid writing custom CSS in `globals.css` unless defining base layer styles or overriding complex third-party library defaults.

## 2. shadcn/ui Integration
- Use shadcn components as the foundation for the UI (Buttons, Inputs, Dialogs, Cards, Tables).
- Never modify the base code in `components/ui/` unless changing fundamental design system behavior.
- Import structure: `import { Button } from "@/components/ui/button"`.

## 3. Tailwind Merging (`cn` utility)
- Always use the `cn` utility (from `clsx` + `tailwind-merge`) when extending component classes to prevent class collisions.
```tsx
import { cn } from "@/lib/utils"

export function MyComponent({ className }: { className?: string }) {
  return <div className={cn("base-class text-lg", className)}>...</div>
}
```
