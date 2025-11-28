import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Get()
  async findAll(
    @Request() req,
    @Query('type') type?: 'income' | 'expense',
    @Query('categoryId') categoryId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('familyId') familyId?: string,
  ) {
    const filters: any = {};

    if (type) filters.type = type;
    if (categoryId) filters.categoryId = categoryId;
    if (startDate) filters.startDate = new Date(startDate);
    if (endDate) filters.endDate = new Date(endDate);
    if (familyId) filters.familyId = familyId;

    return this.transactionsService.findAll(req.user.userId, filters);
  }

  @Get('recent')
  async getRecent(@Request() req, @Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.transactionsService.getRecentTransactions(req.user.userId, limitNum);
  }

  @Get('statistics')
  async getStatistics(
    @Request() req,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.transactionsService.getStatistics(
      req.user.userId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Get('period/:year/:month?')
  async getTotalsByPeriod(
    @Request() req,
    @Param('year') year: string,
    @Param('month') month?: string,
  ) {
    return this.transactionsService.getTotalsByPeriod(
      req.user.userId,
      parseInt(year),
      month ? parseInt(month) : undefined,
    );
  }

  @Post()
  async create(@Request() req, @Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionsService.create(req.user.userId, createTransactionDto);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.transactionsService.findById(id, req.user.userId);
  }

  @Patch(':id')
  async update(@Request() req, @Param('id') id: string, @Body() updateTransactionDto: UpdateTransactionDto) {
    return this.transactionsService.update(id, req.user.userId, updateTransactionDto);
  }

  @Delete(':id')
  async delete(@Request() req, @Param('id') id: string) {
    await this.transactionsService.delete(id, req.user.userId);
    return { message: 'Transaction deleted successfully' };
  }
}
