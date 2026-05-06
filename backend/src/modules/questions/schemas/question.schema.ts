import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: false })
class Option {
  @Prop({ required: true })
  label: string; // e.g. 'A', 'B', 'C', 'D'

  @Prop({ required: true })
  text: string;
}

export const OptionSchema = SchemaFactory.createForClass(Option);

@Schema({ timestamps: true })
export class Question extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Course', required: true, index: true })
  courseId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Exam', index: true })
  examId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  teacherId: Types.ObjectId;

  @Prop({ required: true })
  content: string;

  @Prop()
  mediaUrl?: string;

  @Prop({
    type: [OptionSchema],
    required: true,
    validate: [
      (v) => v.length >= 2 && v.length <= 6,
      'Options must be between 2 and 6',
    ],
  })
  options: Option[];

  @Prop({ required: true })
  correctAnswer: string;

  @Prop()
  explanation?: string;

  @Prop({ enum: ['easy', 'medium', 'hard'], default: 'medium' })
  difficulty: string;

  @Prop({ type: [String] })
  tags?: string[];
}

export const QuestionSchema = SchemaFactory.createForClass(Question);
