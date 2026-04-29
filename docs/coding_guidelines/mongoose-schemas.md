# Mongoose Schema & Database Rules

## 1. Schema Definition
- Use `@nestjs/mongoose` decorators (`@Schema()`, `@Prop()`, `SchemaFactory`).
- Always enable timestamps: `@Schema({ timestamps: true })`.
- Explicitly define Types for `ObjectId` references.

## 2. Example Schema Standard
```typescript
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../users/schemas/user.schema';

@Schema({ timestamps: true })
export class Course extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  teacherId: User | Types.ObjectId;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
```

## 3. Indexing & Optimization
- Use `@Prop({ index: true })` for fields heavily queried (e.g., `courseId` in Questions).
- Create Compound Indexes for unique combinations: `CourseSchema.index({ title: 1, teacherId: 1 }, { unique: true });`.
