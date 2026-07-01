import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AIService } from './ai.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../../common/enums/permission.enum';

@Controller('api/ai')
@UseGuards(JwtAuthGuard)
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('generate-questions')
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.COURSE_CREATE) // Teachers can generate questions
  generateQuestions(@Body() body: { context: string; count?: number }) {
    return this.aiService.generateQuestions(body.context, body.count);
  }

  @Post('chat')
  chat(@Body() body: { context: string; userMessage: string; history?: any[] }) {
    return this.aiService.chatWithContext(body.context, body.userMessage, body.history);
  }

  @Post('summarize')
  summarize(@Body() body: { content: string }) {
    return this.aiService.summarizeDocument(body.content);
  }
}
