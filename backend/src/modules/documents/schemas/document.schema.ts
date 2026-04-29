import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class DocumentEntity extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ type: Types.ObjectId, ref: 'Course', index: true })
  courseId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  uploadedBy: Types.ObjectId;

  @Prop({ required: true })
  fileUrl: string;

  @Prop({ required: true, enum: ['pdf', 'doc', 'ppt', 'other'] })
  fileType: string;

  @Prop({ required: true })
  fileSize: number; // Bytes
}

export const DocumentSchema = SchemaFactory.createForClass(DocumentEntity);
