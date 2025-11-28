import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetsController {
  constructor(private budgetsService: BudgetsService) {}

  @Get()
  async findAll(@Request() req, @Query('familyId') familyId?: string) {
    return this.budgetsService.findAll(req.user.userId, familyId);
  }

  @Get('current')
  async getCurrentBudgets(@Request() req) {
    return this.budgetsService.getCurrentBudgets(req.user.userId);
  }

  @Get('summary')
  async getSummary(@Request() req, @Query('period') period?: string) {
    const currentPeriod = period || new Date().toISOString().slice(0, 7);
    return this.budgetsService.getBudgetSummary(req.user.userId, currentPeriod);
  }

  @Post('recalculate')
  async recalculateAll(@Request() req) {
    await this.budgetsService.recalculateAllBudgets(req.user.userId);
    return { message: 'All budgets recalculated successfully' };
  }

  @Post()
  async create(@Request() req, @Body() createBudgetDto: CreateBudgetDto) {
    return this.budgetsService.create(req.user.userId, createBudgetDto);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.budgetsService.findById(id, req.user.userId);
  }

  @Patch(':id')
  async update(@Request() req, @Param('id') id: string, @Body() updateBudgetDto: UpdateBudgetDto) {
    return this.budgetsService.update(id, req.user.userId, updateBudgetDto);
  }

  @Delete(':id')
  async delete(@Request() req, @Param('id') id: string) {
    await this.budgetsService.delete(id, req.user.userId);
    return { message: 'Budget deleted successfully' };
  }
}