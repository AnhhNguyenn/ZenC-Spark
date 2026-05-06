import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ExamsService } from './exams.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { SaveDraftDto } from './dto/save-draft.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../../common/enums/permission.enum';

@Controller('api/exams')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Post()
  @Permissions(Permission.COURSE_CREATE) // Reusing course create for exam create
  create(@Body() createExamDto: CreateExamDto, @Request() req) {
    return this.examsService.create(createExamDto, req.user.userId);
  }

  @Get()
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query('courseId') courseId: string,
    @Request() req,
  ) {
    return this.examsService.findAll(paginationDto, courseId, req.user);
  }

  @Get('history/me')
  getMyHistory(@Request() req) {
    return this.examsService.getMyHistory(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.examsService.findOne(id);
  }

  @Patch(':id')
  @Permissions(Permission.COURSE_UPDATE)
  update(
    @Param('id') id: string,
    @Body() updateExamDto: UpdateExamDto,
    @Request() req,
  ) {
    return this.examsService.update(id, updateExamDto, req.user);
  }

  @Post(':id/start')
  startExam(@Param('id') id: string, @Request() req) {
    return this.examsService.startExam(id, req.user.userId);
  }

  @Get(':id/live')
  getLiveExamData(@Param('id') id: string, @Request() req) {
    return this.examsService.getLiveExamData(id, req.user.userId);
  }

  @Get(':id/result')
  getExamResult(@Param('id') id: string, @Request() req) {
    return this.examsService.getExamResult(id, req.user.userId);
  }

  @Get('results/:resultId')
  getResultById(@Param('resultId') resultId: string, @Request() req) {
    return this.examsService.getResultById(resultId, req.user.userId);
  }

  @Post(':id/draft')
  saveDraft(
    @Param('id') id: string,
    @Body() saveDraftDto: SaveDraftDto,
    @Request() req,
  ) {
    return this.examsService.saveDraft(id, req.user.userId, saveDraftDto);
  }

  @Post(':id/submit')
  submitExam(
    @Param('id') id: string,
    @Body() submitExamDto: SubmitExamDto,
    @Request() req,
  ) {
    return this.examsService.submitExam(id, req.user.userId, submitExamDto);
  }

  @Delete(':id')
  @Permissions(Permission.COURSE_DELETE) // Reusing course permissions
  remove(@Param('id') id: string, @Request() req) {
    return this.examsService.remove(id, req.user);
  }
}
