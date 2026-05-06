import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Question } from './schemas/question.schema';
import { Exam } from '../exams/schemas/exam.schema';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectModel(Question.name) private questionModel: Model<Question>,
    @InjectModel(Exam.name) private examModel: Model<Exam>,
  ) {}

  async create(
    createQuestionDto: CreateQuestionDto,
    teacherId: string,
  ): Promise<Question> {
    this.validateCorrectAnswer(
      createQuestionDto.options,
      createQuestionDto.correctAnswer,
    );

    const createdQuestion = new this.questionModel({
      ...createQuestionDto,
      courseId: new Types.ObjectId(createQuestionDto.courseId),
      examId: createQuestionDto.examId ? new Types.ObjectId(createQuestionDto.examId) : undefined,
      teacherId: new Types.ObjectId(teacherId),
    });
    const savedQuestion = await createdQuestion.save();

    // Link to exam if examId is provided
    if (createQuestionDto.examId) {
      await this.examModel.findByIdAndUpdate(createQuestionDto.examId, {
        $push: { questionIds: savedQuestion._id },
      });
    }

    return savedQuestion;
  }

  async createBulk(
    questionsData: CreateQuestionDto[],
    teacherId: string,
  ): Promise<Question[]> {
    const docs = questionsData.map((q) => {
      this.validateCorrectAnswer(q.options, q.correctAnswer);
      return {
        ...q,
        courseId: new Types.ObjectId(q.courseId),
        teacherId: new Types.ObjectId(teacherId),
      };
    });
    return this.questionModel.insertMany(docs) as unknown as Question[];
  }

  async findAll(courseId: string, paginationDto: PaginationDto, user?: any) {
    const { page = 1, limit = 10, search } = paginationDto;
    const query: any = {};

    if (courseId) {
      query.courseId = new Types.ObjectId(courseId);
    }
    if (search) {
      query.content = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.questionModel
        .find(query)
        .populate('examId', 'title')
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.questionModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Question> {
    const question = await this.questionModel.findById(id).lean().exec();
    if (!question) throw new NotFoundException(`Question #${id} not found`);
    return question;
  }

  async update(
    id: string,
    updateQuestionDto: UpdateQuestionDto,
    user: any,
  ): Promise<Question> {
    const question = await this.questionModel.findById(id).exec();
    if (!question) throw new NotFoundException(`Question #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      question.teacherId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only update your own questions');
    }

    if (updateQuestionDto.options || updateQuestionDto.correctAnswer) {
      const options = updateQuestionDto.options || question.options;
      const correctAnswer =
        updateQuestionDto.correctAnswer || question.correctAnswer;
      this.validateCorrectAnswer(options, correctAnswer);
    }

    Object.assign(question, updateQuestionDto);
    if (updateQuestionDto.courseId) {
      question.courseId = new Types.ObjectId(updateQuestionDto.courseId);
    }
    if (updateQuestionDto.examId) {
      question.examId = new Types.ObjectId(updateQuestionDto.examId);
    }

    const savedQuestion = await question.save();

    // Update exam linkage if examId is provided/changed
    if (updateQuestionDto.examId) {
      // 1. Remove from all exams first to ensure clean state
      await this.examModel.updateMany(
        { questionIds: savedQuestion._id },
        { $pull: { questionIds: savedQuestion._id } },
      );
      // 2. Add to the new exam
      await this.examModel.findByIdAndUpdate(updateQuestionDto.examId, {
        $addToSet: { questionIds: savedQuestion._id },
      });
    }

    return savedQuestion;
  }

  async remove(id: string, user: any): Promise<{ deleted: boolean }> {
    const question = await this.questionModel.findById(id).exec();
    if (!question) throw new NotFoundException(`Question #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      question.teacherId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only delete your own questions');
    }

    await this.examModel.updateMany(
      { questionIds: new Types.ObjectId(id) },
      { $pull: { questionIds: new Types.ObjectId(id) } },
    );

    await this.questionModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }

  private validateCorrectAnswer(options: any[], correctAnswer: string) {
    const labels = options.map((opt) => opt.label);
    if (!labels.includes(correctAnswer)) {
      throw new BadRequestException(
        'correctAnswer must match one of the option labels',
      );
    }
  }
}
