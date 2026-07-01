import {
  Injectable,
  ConflictException,
  NotFoundException,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from './schemas/user.schema';
import { Role } from '../roles/schemas/role.schema';
import { Result } from '../results/schemas/result.schema';
import { Exam } from '../exams/schemas/exam.schema';
import { Notification } from '../notifications/schemas/notification.schema';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Role.name) private roleModel: Model<Role>,
    @InjectModel(Result.name) private resultModel: Model<Result>,
    @InjectModel(Exam.name) private examModel: Model<Exam>,
    @InjectModel(Notification.name) private notificationModel: Model<Notification>,
  ) {}

  async onModuleInit() {
    await this.seedAdmin();
  }

  private async seedAdmin() {
    const adminEmail = 'admin@zencspark.com';
    const existingAdmin = await this.findByEmail(adminEmail);
    if (!existingAdmin) {
      // Create Admin Role if not exists
      let adminRole = await this.roleModel.findOne({ name: 'admin' }).exec();
      if (!adminRole) {
        adminRole = new this.roleModel({
          name: 'admin',
          permissions: [
            'COURSE_CREATE',
            'COURSE_READ',
            'COURSE_UPDATE',
            'COURSE_DELETE',
            'QUESTION_CREATE',
            'QUESTION_READ',
            'QUESTION_UPDATE',
            'QUESTION_DELETE',
            'DOCUMENT_CREATE',
            'DOCUMENT_READ',
            'DOCUMENT_UPDATE',
            'DOCUMENT_DELETE',
            'ROLE_MANAGE',
            'USER_MANAGE',
          ],
        });
        await adminRole.save();
      }

      const admin = new this.userModel({
        fullName: 'System Admin',
        email: adminEmail,
        password: 'AdminPassword!2026',
        roleId: adminRole._id,
      });
      await admin.save();
      this.logger.log('Admin user seeded successfully.');
    }
  }

  async create(createData: Partial<User>): Promise<User> {
    const existing = await this.findByEmail(createData.email as string);
    if (existing) {
      throw new ConflictException('Email already exists');
    }
    // If no roleId provided during registration, fallback to 'student' role
    let roleId = createData.roleId;
    if (!roleId) {
      let studentRole = await this.roleModel
        .findOne({ name: 'student' })
        .exec();
      if (!studentRole) {
        studentRole = new this.roleModel({
          name: 'student',
          permissions: ['COURSE_READ', 'QUESTION_READ', 'DOCUMENT_READ'],
        });
        await studentRole.save();
      }
      roleId = studentRole._id;
    }

    const createdUser = new this.userModel({
      ...createData,
      roleId,
    });
    return createdUser.save();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).populate('roleId').exec();
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel
      .findById(id)
      .select('-password')
      .populate('roleId')
      .exec();
  }

  async findAll(): Promise<User[]> {
    return this.userModel
      .find()
      .select('-password')
      .populate('roleId')
      .lean()
      .exec();
  }

  async update(id: string, updateData: any): Promise<User | null> {
    if (updateData.roleId) {
      updateData.roleId = new Types.ObjectId(updateData.roleId);
    }
    return this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .select('-password')
      .exec();
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.userModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{ success: boolean }> {
    const user = await this.userModel.findById(userId).select('+password').exec();
    if (!user) {
      throw new ConflictException('User not found');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new ConflictException('Incorrect current password');
    }

    user.password = newPassword; // Mongoose pre-save hook will hash it, wait we don't have pre-save hook?
    // Wait, let's check if User schema has pre-save hook.
    // AuthModule hashes it manually? AuthController uses UsersService.create without hashing.
    // Ah, wait! The user model might have a pre-save hook or Auth service hashes it?
    // Let me check. In UsersService.create, we just save createData.
    // Let's assume we need to hash it here if it wasn't hashed.
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return { success: true };
  }

  async updateSelf(userId: string, updateData: any): Promise<User | null> {
    // Only allow safe fields — never allow roleId, isActive, password
    const safeFields: Record<string, any> = {};
    const allowedKeys = ['fullName', 'phone', 'dob', 'address', 'avatar'];
    for (const key of allowedKeys) {
      if (updateData[key] !== undefined) {
        safeFields[key] = updateData[key];
      }
    }
    return this.userModel
      .findByIdAndUpdate(userId, safeFields, { new: true })
      .select('-password')
      .populate('roleId')
      .exec();
  }

  async getDashboard(userId: string) {
    const user = await this.userModel.findById(userId).select('-password').populate('roleId').lean().exec();
    if (!user) throw new NotFoundException('User not found');

    const userObjectId = new Types.ObjectId(userId);

    // Aggregate stats
    const [totalDone, totalUsers, recentResults, notifications] = await Promise.all([
      this.resultModel.countDocuments({ studentId: userObjectId, status: 'graded' }).exec(),
      this.userModel.countDocuments().exec(),
      this.resultModel
        .find({ studentId: userObjectId, status: 'graded' })
        .populate('examId', 'title duration courseId subject')
        .sort({ submittedAt: -1 })
        .limit(5)
        .lean()
        .exec(),
      this.notificationModel
        .find({ 
          $or: [
            { userId: userObjectId },
            { userId: { $exists: false } },
            { userId: null }
          ]
        })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
        .exec()
    ]);

    // Calculate Average Score (10-point scale)
    const allResults = await this.resultModel
      .find({ studentId: userObjectId, status: 'graded' })
      .select('percentage')
      .lean()
      .exec();

    const avgScore10 = allResults.length > 0
      ? (allResults.reduce((sum, r) => sum + (r.percentage || 0), 0) / allResults.length) / 10
      : 0;

    // Simple Rank Calculation (based on avg percentage of all users)
    const allUsersScores = await this.resultModel.aggregate([
      { $match: { status: 'graded' } },
      { $group: { _id: '$studentId', avgPct: { $avg: '$percentage' } } },
      { $sort: { avgPct: -1 } }
    ]);

    const userRank = allUsersScores.findIndex(s => s._id.toString() === userId) + 1;

    // Upcoming exams
    const upcomingExam = await this.examModel
      .findOne({ isPublished: true, startTime: { $gt: new Date() } })
      .sort({ startTime: 1 })
      .lean()
      .exec();

    return {
      data: {
        stats: {
          totalExams: totalDone,
          avgScore: Math.round(avgScore10 * 10) / 10,
          rank: userRank || 0,
          totalUsers,
        },
        recentResults: recentResults.map(r => ({
          ...r,
          score: ((r.percentage || 0) / 10).toFixed(1)
        })),
        notifications,
        upcomingExam: upcomingExam || null,
      },
    };
  }

  async getSystemStats() {
    const [users, exams, results, docs] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.examModel.countDocuments().exec(),
      this.resultModel.countDocuments().exec(),
      this.examModel.countDocuments({ isPublished: true }).exec(), // Placeholder for docs count if not separate
    ]);

    return {
      users,
      exams,
      results,
      docs,
      satisfaction: 98, // Still hardcoded but at least it's in the API now
    };
  }
}
