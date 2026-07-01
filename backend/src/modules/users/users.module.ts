import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { Role, RoleSchema } from '../roles/schemas/role.schema';
import { Result, ResultSchema } from '../results/schemas/result.schema';
import { Exam, ExamSchema } from '../exams/schemas/exam.schema';
import { Notification, NotificationSchema } from '../notifications/schemas/notification.schema';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: Result.name, schema: ResultSchema },
      { name: Exam.name, schema: ExamSchema },
      { name: Notification.name, schema: NotificationSchema },
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [MongooseModule, UsersService],
})
export class UsersModule {}
