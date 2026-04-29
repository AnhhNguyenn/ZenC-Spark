import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: false })
class AnswerDraft {
  @Prop({ type: Types.ObjectId, required: true })
  questionId: Types.ObjectId;

  @Prop({ required: true })
  selectedAnswer: string;
}
export const AnswerDraftSchema = SchemaFactory.createForClass(AnswerDraft);

@Schema()
export class DraftAnswer extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Exam', required: true })
  examId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  studentId: Types.ObjectId;

  @Prop({ type: [AnswerDraftSchema], default: [] })
  answers: AnswerDraft[];

  @Prop({ default: Date.now })
  lastSavedAt: Date;
}

export const DraftAnswerSchema = SchemaFactory.createForClass(DraftAnswer);
DraftAnswerSchema.index({ examId: 1, studentId: 1 }, { unique: true });
