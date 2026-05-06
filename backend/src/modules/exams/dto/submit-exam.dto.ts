import {
  IsString,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AnswerDto } from './save-draft.dto';

export class SubmitExamDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];

  @IsEnum(['manual', 'auto_timeout', 'cheating_detected', 'system_forced'])
  @IsNotEmpty()
  submitType: string;
}
