import { IsString, IsNotEmpty, IsOptional, IsMongoId } from 'class-validator';

export class UploadDocumentDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsMongoId()
  courseId?: string;
}
