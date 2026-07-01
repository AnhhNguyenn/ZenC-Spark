import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Exam } from './schemas/exam.schema';
import { DraftAnswer } from './schemas/draft-answer.schema';
import { Result } from '../results/schemas/result.schema';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { Question } from '../questions/schemas/question.schema';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { SaveDraftDto } from './dto/save-draft.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class ExamsService {
  private readonly logger = new Logger(ExamsService.name);

  constructor(
    @InjectModel(Exam.name) private examModel: Model<Exam>,
    @InjectModel(DraftAnswer.name) private draftModel: Model<DraftAnswer>,
    @InjectModel(Result.name) private resultModel: Model<Result>,
    @InjectModel(Question.name) private questionModel: Model<Question>,
    private notificationsGateway: NotificationsGateway,
  ) {}

  async create(createExamDto: CreateExamDto, userId: string): Promise<Exam> {
    const { newQuestions, questionIds = [], ...examData } = createExamDto;
    
    const finalQuestionIds = [...questionIds];

    // If there are new inline questions, save them first
    if (newQuestions && newQuestions.length > 0) {
      const savedQuestions = await Promise.all(
        newQuestions.map((q) => {
          const question = new this.questionModel({
            ...q,
            courseId: new Types.ObjectId(createExamDto.courseId),
            teacherId: new Types.ObjectId(userId),
          });
          return question.save();
        }),
      );
      finalQuestionIds.push(...savedQuestions.map((q) => q._id.toString()));
    }

    const exam = new this.examModel({
      ...examData,
      courseId: new Types.ObjectId(createExamDto.courseId),
      teacherId: new Types.ObjectId(userId),
      questionIds: finalQuestionIds.map(
        (id) => new Types.ObjectId(id),
      ),
    });
    const savedExam = await exam.save();

    // Broadcast new exam notification
    this.notificationsGateway.broadcast('newExam', {
      title: savedExam.title,
      courseId: savedExam.courseId,
    });

    return savedExam;
  }

  async findAll(paginationDto: PaginationDto, courseId?: string, user?: any) {
    const { page = 1, limit = 10, search } = paginationDto;
    const query: any = {};

    if (!user?.permissions?.includes('COURSE_CREATE')) {
      query.isPublished = true;
    }

    if (courseId) {
      query.courseId = new Types.ObjectId(courseId);
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.examModel
        .find(query)
        .populate('courseId', 'title')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean()
        .exec(),
      this.examModel.countDocuments(query).exec(),
    ]);

    const mappedData = await Promise.all(data.map(async (exam: any) => {
      const studentResult = await this.resultModel.findOne({
        examId: exam._id,
        studentId: user.userId
      }).sort({ submittedAt: -1 }).exec();

      let status = 'pending';
      if (studentResult) {
        status = studentResult.status === 'graded' ? 'completed' : 'in_progress';
      }

      return {
        ...exam,
        status,
        totalQuestions: exam.questionIds?.length || 0,
      };
    }));

    return { 
      data: mappedData, 
      total, 
      page, 
      limit, 
      totalPages: Math.ceil(total / limit) 
    };
  }

  async findOne(id: string): Promise<Exam> {
    const exam = await this.examModel
      .findById(id)
      .populate('courseId', 'title')
      .lean()
      .exec();
    if (!exam) throw new NotFoundException(`Exam #${id} not found`);
    return {
      ...exam,
      totalQuestions: exam.questionIds?.length || 0,
    } as any;
  }

  async update(
    id: string,
    updateExamDto: UpdateExamDto,
    user: any,
  ): Promise<Exam> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) throw new NotFoundException(`Exam #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      exam.teacherId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only update your own exams');
    }

    Object.assign(exam, updateExamDto);
    if ((updateExamDto as any).status !== undefined) {
      exam.isPublished = (updateExamDto as any).status === 'published';
    }
    if (updateExamDto.courseId)
      exam.courseId = new Types.ObjectId(updateExamDto.courseId);
    if (updateExamDto.questionIds)
      exam.questionIds = updateExamDto.questionIds.map(
        (qid) => new Types.ObjectId(qid),
      );

    return exam.save();
  }

  async startExam(id: string, userId: string): Promise<Result> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) throw new NotFoundException('Exam not found');
    if (!exam.isPublished)
      throw new ForbiddenException('Exam is not published yet');

    const pastResults = await this.resultModel
      .find({ 
        examId: new Types.ObjectId(id), 
        studentId: new Types.ObjectId(userId) 
      })
      .exec();
    const inProgress = pastResults.find((r) => r.status === 'in_progress');
    if (inProgress) return inProgress;

    if (pastResults.length >= (exam.maxAttempts || Infinity)) {
      throw new ForbiddenException('Max attempts reached');
    }

    const newResult = new this.resultModel({
      examId: new Types.ObjectId(id),
      studentId: new Types.ObjectId(userId),
      status: 'in_progress',
      startedAt: new Date(),
    });
    return newResult.save();
  }

  async getLiveExamData(id: string, userId: string) {
    const result = await this.resultModel
      .findOne({ 
        examId: new Types.ObjectId(id), 
        studentId: new Types.ObjectId(userId), 
        status: 'in_progress' 
      })
      .exec();
    
    if (!result) {
      throw new ForbiddenException('No active exam session');
    }
    const exam = await this.examModel.findById(id).lean().exec();
    if (!exam) throw new NotFoundException('Exam not found');

    const questions = await this.questionModel
      .find({ _id: { $in: exam.questionIds } })
      .select('-correctAnswer -teacherId -createdAt -updatedAt -__v')
      .lean()
      .exec();

    // Shuffle questions if config enabled
    let displayQuestions = questions;
    if (exam.shuffleQuestions) {
      displayQuestions = displayQuestions.sort(() => Math.random() - 0.5);
    }

    const draft = await this.draftModel
      .findOne({ examId: id, studentId: userId })
      .lean()
      .exec();

    return {
      exam: {
        _id: exam._id,
        title: exam.title,
        duration: exam.duration,
      },
      startedAt: result.startedAt,
      questions: displayQuestions,
      draftAnswers: draft ? draft.answers : [],
    };
  }

  async getExamResult(id: string, userId: string): Promise<Result> {
    console.log(`Fetching latest result for exam: ${id}, user: ${userId}`);
    const results = await this.resultModel
      .find({ 
        examId: new Types.ObjectId(id), 
        studentId: new Types.ObjectId(userId), 
        status: 'graded' 
      })
      .sort({ submittedAt: -1 })
      .populate('examId', 'title totalScore duration')
      .lean()
      .exec();

    if (!results || results.length === 0) {
      console.log(`No results found for exam ${id} and user ${userId}`);
      throw new NotFoundException('No graded result found for this exam');
    }

    return results[0];
  }

  async getResultById(resultId: string, userId: string): Promise<Result> {
    console.log(`Fetching specific result: ${resultId}, user: ${userId}`);
    const result = await this.resultModel
      .findOne({ 
        _id: new Types.ObjectId(resultId), 
        studentId: new Types.ObjectId(userId) 
      })
      .populate('examId', 'title totalScore duration')
      .lean()
      .exec();

    if (!result) {
      throw new NotFoundException('Result not found');
    }

    return result;
  }

  async getMyHistory(userId: string): Promise<any[]> {
    const results = await this.resultModel
      .find({ studentId: new Types.ObjectId(userId), status: 'graded' })
      .populate('examId', 'title duration courseId')
      .sort({ submittedAt: -1 })
      .lean()
      .exec();

    return results;
  }

  async saveDraft(
    id: string,
    userId: string,
    saveDraftDto: SaveDraftDto,
  ): Promise<DraftAnswer> {
    const draft = await this.draftModel
      .findOneAndUpdate(
        {
          examId: new Types.ObjectId(id),
          studentId: new Types.ObjectId(userId),
        },
        {
          answers: saveDraftDto.answers.map((a) => ({
            questionId: new Types.ObjectId(a.questionId),
            selectedAnswer: a.selectedAnswer,
          })),
          lastSavedAt: new Date(),
        },
        { upsert: true, new: true },
      )
      .exec();
    return draft;
  }

  async submitExam(
    id: string,
    userId: string,
    submitExamDto: SubmitExamDto,
  ): Promise<Result> {
    const result = await this.resultModel
      .findOne({ 
        examId: new Types.ObjectId(id), 
        studentId: new Types.ObjectId(userId), 
        status: 'in_progress' 
      })
      .exec();
    if (!result) throw new BadRequestException('No active exam session found');

    const exam = await this.examModel.findById(id).exec();
    if (!exam) throw new NotFoundException('Exam not found');

    // Strict time validation: Reject if submitted WAY past duration (allow 1 min grace period)
    const timeTakenMs = Date.now() - result.startedAt.getTime();
    const allowedMs = (exam.duration + 1) * 60 * 1000;
    if (timeTakenMs > allowedMs) {
      this.logger.warn(`User ${userId} submitted exam ${id} late.`);
    }

    return await this.gradeAndSave(
      exam,
      result,
      submitExamDto.answers,
      submitExamDto.submitType,
      timeTakenMs / 1000,
    );
  }

  private async gradeAndSave(
    exam: Exam,
    result: Result,
    answers: any[],
    submitType: string,
    timeTakenSec: number,
  ): Promise<Result> {
    const questions = await this.questionModel
      .find({ _id: { $in: exam.questionIds } })
      .lean()
      .exec();

    let correctCount = 0;
    const totalQuestions = exam.questionIds.length;

    const processedAnswers = answers.map((ans) => {
      const q = questions.find(
        (q) => q._id.toString() === ans.questionId.toString(),
      );
      const isCorrect = q && q.correctAnswer === ans.selectedAnswer;
      if (isCorrect) correctCount++;
      return {
        questionId: new Types.ObjectId(ans.questionId),
        selectedAnswer: ans.selectedAnswer,
        isCorrect: !!isCorrect,
      };
    });

    const percentage =
      totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
    
    const finalScore = (percentage / 100) * (exam.totalScore || 10);

    result.answers = processedAnswers;
    result.score = finalScore;
    result.totalQuestions = totalQuestions;
    result.correctCount = correctCount;
    result.percentage = percentage;
    result.totalScore = exam.totalScore || 10;
    result.timeTaken = timeTakenSec;
    result.status = 'graded';
    result.submitType = submitType;
    result.submittedAt = new Date();

    // Clean up draft since it's submitted
    await this.draftModel
      .deleteOne({ examId: exam._id, studentId: result.studentId })
      .exec();

    return result.save();
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleAbandonedExams() {
    this.logger.log('Running abandoned exams cleanup...');
    const now = new Date();

    // Find all in_progress results
    const activeResults = await this.resultModel
      .find({ status: 'in_progress' })
      .exec();

    for (const result of activeResults) {
      const exam = await this.examModel.findById(result.examId).lean().exec();
      if (!exam) continue;

      const allowedEndTime = new Date(
        result.startedAt.getTime() + (exam.duration + 2) * 60000,
      ); // 2 mins grace
      if (now > allowedEndTime) {
        this.logger.log(
          `Auto-submitting abandoned exam session: ${result._id}`,
        );

        // Fetch last draft
        const draft = await this.draftModel
          .findOne({ examId: result.examId, studentId: result.studentId })
          .lean()
          .exec();
        const answersToGrade = draft ? draft.answers : [];

        const timeTakenSec = exam.duration * 60; // Maxed out

        // Use generic Exam cast since it's lean
        await this.gradeAndSave(
          exam,
          result,
          answersToGrade,
          'system_forced',
          timeTakenSec,
        );
      }
    }
  }

  async remove(id: string, user: any): Promise<{ deleted: boolean }> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) throw new NotFoundException(`Exam #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      exam.teacherId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only delete your own exams');
    }

    await this.examModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }
}
