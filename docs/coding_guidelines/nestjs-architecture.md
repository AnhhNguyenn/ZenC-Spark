# NestJS Architecture & DTO Standards

## 1. Modular Architecture
- Every feature MUST have its own module (e.g., `UsersModule`, `ExamsModule`).
- Use dependency injection strictly. Controllers handle HTTP routing; Services handle business logic.
- Avoid circular dependencies. If necessary, use `forwardRef()` or refactor into a shared module.

## 2. DTOs & Validation
- Use `class-validator` and `class-transformer` for all incoming payload validations.
- Every POST/PATCH endpoint MUST have a corresponding DTO class.
- Always use `@IsString()`, `@IsNumber()`, `@IsOptional()`, etc.
- Example:
  ```typescript
  import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
  export class CreateCourseDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;
  }
  ```

## 3. Global Pipes
- Ensure `ValidationPipe` is enabled globally with `whitelist: true` and `forbidNonWhitelisted: true` to strip out unwanted payload properties.
