import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification } from './schemas/notification.schema';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<Notification>,
  ) {}

  async create(title: string, message: string, type = 'info', userId?: string): Promise<Notification> {
    const notif = new this.notificationModel({
      title,
      message,
      type,
      userId: userId ? new Types.ObjectId(userId) : undefined,
    });
    return notif.save();
  }

  async findAllForUser(userId: string) {
    // Find notifications belonging specifically to user, or global ones (userId null)
    const userOid = new Types.ObjectId(userId);
    const notifications = await this.notificationModel
      .find({
        $or: [
          { userId: userOid },
          { userId: { $exists: false } },
          { userId: null },
        ],
      })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    // Map global read state
    return notifications.map(notif => {
      const isRead = notif.userId 
        ? notif.isRead 
        : notif.readByUsers?.some((id: any) => id.toString() === userId) || false;
      return {
        ...notif,
        isRead,
      };
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    const notif = await this.notificationModel.findById(notificationId).exec();
    if (!notif) return { success: false };

    if (notif.userId) {
      notif.isRead = true;
    } else {
      // Global notification read tracking
      const userOid = new Types.ObjectId(userId);
      if (!notif.readByUsers.some(id => id.toString() === userId)) {
        notif.readByUsers.push(userOid);
      }
    }
    await notif.save();
    return { success: true };
  }
}
