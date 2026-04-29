import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Exam extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ type: Types.ObjectId, ref: 'Course', required: true, index: true })
  courseId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  teacherId: Types.ObjectId;

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'Question' }],
    required: true,
    validate: [(v) => v.length > 0, 'Exam must have at least one question'],
  })
  questionIds: Types.ObjectId[];

  @Prop({ required: true })
  duration: number; // in minutes

  @Prop({ default: 1 })
  maxAttempts: number;

  @Prop({ default: false })
  shuffleQuestions: boolean;

  @Prop({ default: false })
  isPublished: boolean;

  @Prop()
  startTime?: Date;

  @Prop()
  endTime?: Date;
}

export const ExamSchema = SchemaFactory.createForClass(Exam);
