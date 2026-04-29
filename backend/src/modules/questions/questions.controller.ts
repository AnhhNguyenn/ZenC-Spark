import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../../common/enums/permission.enum';

@Controller('api/questions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Post()
  @Permissions(Permission.QUESTION_CREATE)
  create(@Body() createQuestionDto: CreateQuestionDto, @Request() req) {
    return this.questionsService.create(createQuestionDto, req.user.userId);
  }

  @Post('bulk')
  @Permissions(Permission.QUESTION_CREATE)
  createBulk(@Body() createQuestionDtos: CreateQuestionDto[], @Request() req) {
    return this.questionsService.createBulk(
      createQuestionDtos,
      req.user.userId,
    );
  }

  @Get()
  @Permissions(Permission.QUESTION_READ)
  findAll(
    @Query('courseId') courseId: string,
    @Query() paginationDto: PaginationDto,
    @Request() req,
  ) {
    return this.questionsService.findAll(courseId, paginationDto, req.user);
  }

  @Get(':id')
  @Permissions(Permission.QUESTION_READ)
  findOne(@Param('id') id: string) {
    return this.questionsService.findOne(id);
  }

  @Patch(':id')
  @Permissions(Permission.QUESTION_UPDATE)
  update(
    @Param('id') id: string,
    @Body() updateQuestionDto: UpdateQuestionDto,
    @Request() req,
  ) {
    return this.questionsService.update(id, updateQuestionDto, req.user);
  }

  @Delete(':id')
  @Permissions(Permission.QUESTION_DELETE)
  remove(@Param('id') id: string, @Request() req) {
    return this.questionsService.remove(id, req.user);
  }
}
