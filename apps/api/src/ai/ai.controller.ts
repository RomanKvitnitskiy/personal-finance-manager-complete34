import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private aiService: AiService) {}

  @Get('insights')
  async getInsights(@Request() req) {
    return this.aiService.getInsights(req.user.userId);
  }

  @Get('recommendations')
  async getRecommendations(@Request() req) {
    return this.aiService.getRecommendations(req.user.userId);
  }

  @Get('predict-expenses')
  async predictExpenses(@Request() req) {
    return this.aiService.predictExpenses(req.user.userId);
  }
}
