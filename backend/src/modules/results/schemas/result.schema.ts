import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: false })
class SubmittedAnswer {
  @Prop({ type: Types.ObjectId, required: true })
  questionId: Types.ObjectId;

  @Prop({ required: true })
  selectedAnswer: string;
}
export const SubmittedAnswerSchema =
  SchemaFactory.createForClass(SubmittedAnswer);

@Schema({ timestamps: true })
export class Result extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Exam', required: true, index: true })
  examId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  studentId: Types.ObjectId;

  @Prop({ type: [SubmittedAnswerSchema], default: [] })
  answers: SubmittedAnswer[];

  @Prop()
  score?: number;

  @Prop()
  totalQuestions?: number;

  @Prop()
  correctCount?: number;

  @Prop()
  percentage?: number;

  @Prop()
  timeTaken?: number; // in seconds

  @Prop({
    required: true,
    enum: ['in_progress', 'submitted', 'graded'],
    default: 'in_progress',
  })
  status: string;

  @Prop({ enum: ['manual', 'auto_timeout', 'system_forced'] })
  submitType?: string;

  @Prop({ required: true, default: Date.now })
  startedAt: Date;

  @Prop()
  submittedAt?: Date;
}

export const ResultSchema = SchemaFactory.createForClass(Result);
