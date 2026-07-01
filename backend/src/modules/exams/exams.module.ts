import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Exam, ExamSchema } from './schemas/exam.schema';
import { DraftAnswer, DraftAnswerSchema } from './schemas/draft-answer.schema';
import { ResultsModule } from '../results/results.module';
import { QuestionsModule } from '../questions/questions.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ExamsService } from './exams.service';
import { ExamsController } from './exams.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Exam.name, schema: ExamSchema },
      { name: DraftAnswer.name, schema: DraftAnswerSchema },
    ]),
    ResultsModule,
    QuestionsModule,
    NotificationsModule,
  ],
  controllers: [ExamsController],
  providers: [ExamsService],
  exports: [MongooseModule, ExamsService],
})
export class ExamsModule {}
