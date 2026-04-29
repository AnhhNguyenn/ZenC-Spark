import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Course } from './schemas/course.schema';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class CoursesService {
  constructor(@InjectModel(Course.name) private courseModel: Model<Course>) {}

  async create(
    createCourseDto: CreateCourseDto,
    teacherId: string,
  ): Promise<Course> {
    const createdCourse = new this.courseModel({
      ...createCourseDto,
      teacherId: new Types.ObjectId(teacherId),
    });
    return createdCourse.save();
  }

  async findAll(paginationDto: PaginationDto, user?: any) {
    const { page = 1, limit = 10, search } = paginationDto;
    const query: any = {};

    // For students or public, only show published. For others, they can see drafts.
    if (!user || !user.permissions?.includes('COURSE_CREATE')) {
      query.isPublished = true;
    }

    // Apply managedCategories filter if teacher
    if (
      user &&
      user.managedCategories &&
      user.managedCategories.length > 0 &&
      !user.permissions?.includes('ROLE_MANAGE')
    ) {
      query.category = { $in: user.managedCategories };
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.courseModel.find(query).skip(skip).limit(limit).lean().exec(),
      this.courseModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseModel.findById(id).lean().exec();
    if (!course) throw new NotFoundException(`Course #${id} not found`);
    return course;
  }

  async update(
    id: string,
    updateCourseDto: UpdateCourseDto,
    user: any,
  ): Promise<Course> {
    const course = await this.courseModel.findById(id).exec();
    if (!course) throw new NotFoundException(`Course #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      course.teacherId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only update your own courses');
    }

    Object.assign(course, updateCourseDto);
    return course.save();
  }

  async remove(id: string, user: any): Promise<{ deleted: boolean }> {
    const course = await this.courseModel.findById(id).exec();
    if (!course) throw new NotFoundException(`Course #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      course.teacherId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only delete your own courses');
    }

    await this.courseModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }
}
