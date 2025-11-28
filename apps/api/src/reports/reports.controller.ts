import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('dashboard')
  async getDashboard(@Request() req) {
    return this.reportsService.getDashboardSummary(req.user.userId);
  }

  @Get('trends')
  async getTrends(@Request() req, @Query('months') months?: string) {
    const monthsNum = months ? parseInt(months, 10) : 6;
    return this.reportsService.getMonthlyTrends(req.user.userId, monthsNum);
  }

  @Get('category-breakdown')
  async getCategoryBreakdown(
    @Request() req,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.reportsService.getCategoryBreakdown(
      req.user.userId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Get('yearly')
  async getYearlyComparison(@Request() req, @Query('year') year?: string) {
    const yearNum = year ? parseInt(year, 10) : new Date().getFullYear();
    return this.reportsService.getYearlyComparison(req.user.userId, yearNum);
  }

  @Get('budget-performance')
  async getBudgetPerformance(@Request() req, @Query('period') period?: string) {
    const currentPeriod = period || new Date().toISOString().slice(0, 7);
    return this.reportsService.getBudgetPerformance(req.user.userId, currentPeriod);
  }

  @Get('insights')
  async getInsights(@Request() req, @Query('period') period?: string) {
    return this.reportsService.getInsights(req.user.userId, period);
  }
}