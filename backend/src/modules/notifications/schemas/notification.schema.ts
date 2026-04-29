import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Notification extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  userId?: Types.ObjectId; // Empty means global notification for all

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ default: 'info' })
  type: string; // 'info' | 'success' | 'warning' | 'error'

  @Prop({ type: [Types.ObjectId], default: [] })
  readByUsers: Types.ObjectId[]; // For global notifications

  @Prop({ default: false })
  isRead: boolean; // For personal notifications
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
