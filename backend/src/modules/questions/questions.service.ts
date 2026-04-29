import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Question } from './schemas/question.schema';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectModel(Question.name) private questionModel: Model<Question>,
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
      teacherId: new Types.ObjectId(teacherId),
    });
    return createdQuestion.save();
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
      this.questionModel.find(query).skip(skip).limit(limit).lean().exec(),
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
    return question.save();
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
