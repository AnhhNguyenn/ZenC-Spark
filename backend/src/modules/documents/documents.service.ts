import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { DocumentEntity } from './schemas/document.schema';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectModel(DocumentEntity.name)
    private documentModel: Model<DocumentEntity>,
  ) {}

  async create(
    title: string,
    courseId: string | undefined,
    file: Express.Multer.File,
    userId: string,
  ): Promise<DocumentEntity> {
    const fileType = this.determineFileType(file.mimetype);

    const newDoc = new this.documentModel({
      title,
      courseId: courseId ? new Types.ObjectId(courseId) : undefined,
      uploadedBy: new Types.ObjectId(userId),
      fileUrl: file.path, // Store the local path for MVP
      fileType,
      fileSize: file.size,
    });

    return newDoc.save();
  }

  async findAll(paginationDto: PaginationDto) {
    const { page = 1, limit = 10, search } = paginationDto;
    const query: any = {};

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.documentModel.find(query).skip(skip).limit(limit).lean().exec(),
      this.documentModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<DocumentEntity> {
    const doc = await this.documentModel.findById(id).lean().exec();
    if (!doc) throw new NotFoundException(`Document #${id} not found`);
    return doc;
  }

  async remove(id: string, user: any): Promise<{ deleted: boolean }> {
    const doc = await this.documentModel.findById(id).exec();
    if (!doc) throw new NotFoundException(`Document #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      doc.uploadedBy.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only delete your own documents');
    }

    // Note: In a real app, we should also delete the physical file from the `uploads/` folder using fs.unlink
    await this.documentModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }

  async update(id: string, updateData: any, user: any): Promise<DocumentEntity> {
    const doc = await this.documentModel.findById(id).exec();
    if (!doc) throw new NotFoundException(`Document #${id} not found`);

    if (
      !user.permissions?.includes('ROLE_MANAGE') &&
      doc.uploadedBy.toString() !== user.userId
    ) {
      throw new ForbiddenException('You can only update your own documents');
    }

    if (updateData.courseId) {
      updateData.courseId = new Types.ObjectId(updateData.courseId);
    }

    Object.assign(doc, updateData);
    return doc.save();
  }

  private determineFileType(mimeType: string): string {
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.includes('word') || mimeType.includes('document'))
      return 'doc';
    if (mimeType.includes('powerpoint') || mimeType.includes('presentation'))
      return 'ppt';
    return 'other';
  }
}
