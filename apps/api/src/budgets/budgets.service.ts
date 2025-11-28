import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Budget } from './schemas/budget.schema';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { TransactionsService } from '../transactions/transactions.service';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectModel(Budget.name) private budgetModel: Model<Budget>,
    @Inject(forwardRef(() => TransactionsService))
    private transactionsService: TransactionsService,
  ) {}

  async create(userId: string, createBudgetDto: CreateBudgetDto): Promise<Budget> {
    const budget = new this.budgetModel({
      ...createBudgetDto,
      userId: new Types.ObjectId(userId),
      categoryId: new Types.ObjectId(createBudgetDto.categoryId),
      spent: 0,
      remaining: createBudgetDto.amount,
    });

    const savedBudget = await budget.save();
    
    // Пересчитываем spent на основе существующих транзакций
    await this.recalculateBudgetSpent(savedBudget._id.toString(), userId);
    
    return this.findById(savedBudget._id.toString(), userId);
  }

  async findAll(userId: string, familyId?: string): Promise<Budget[]> {
    const query: any = {
      $or: [{ userId: new Types.ObjectId(userId) }],
    };

    if (familyId) {
      query.$or.push({ familyId: new Types.ObjectId(familyId) });
    }

    return this.budgetModel
      .find(query)
      .populate('categoryId', 'name icon color type')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string, userId: string): Promise<Budget> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid budget ID');
    }

    const budget = await this.budgetModel
      .findById(id)
      .populate('categoryId', 'name icon color type')
      .exec();

    if (!budget) {
      throw new NotFoundException('Budget not found');
    }

    if (budget.userId.toString() !== userId && (!budget.familyId || budget.familyId.toString() !== userId)) {
      throw new ForbiddenException('Access denied');
    }

    return budget;
  }

  async update(id: string, userId: string, updateBudgetDto: UpdateBudgetDto): Promise<Budget> {
    const budget = await this.findById(id, userId);

    Object.assign(budget, updateBudgetDto);

    if (updateBudgetDto.categoryId) {
      budget.categoryId = new Types.ObjectId(updateBudgetDto.categoryId) as any;
    }

    if (updateBudgetDto.amount !== undefined) {
      budget.remaining = updateBudgetDto.amount - budget.spent;
    }

    await budget.save();
    
    // Пересчитываем spent после обновления
    await this.recalculateBudgetSpent(id, userId);
    
    return this.findById(id, userId);
  }

  async delete(id: string, userId: string): Promise<void> {
    const budget = await this.findById(id, userId);
    await budget.deleteOne();
  }

  async getCurrentBudgets(userId: string): Promise<Budget[]> {
    const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM
    const budgets = await this.budgetModel
      .find({
        userId: new Types.ObjectId(userId),
        period: currentPeriod,
      })
      .populate('categoryId', 'name icon color type')
      .exec();

    // Пересчитываем spent для всех бюджетов
    for (const budget of budgets) {
      await this.recalculateBudgetSpent(budget._id.toString(), userId);
    }

    // Перезагружаем бюджеты после пересчета
    return this.budgetModel
      .find({
        userId: new Types.ObjectId(userId),
        period: currentPeriod,
      })
      .populate('categoryId', 'name icon color type')
      .exec();
  }

  async getBudgetSummary(userId: string, period: string) {
    const budgets = await this.budgetModel
      .find({
        userId: new Types.ObjectId(userId),
        period,
      })
      .populate('categoryId', 'name icon color type')
      .exec();

    const totalBudget = budgets.reduce((sum, b: any) => sum + (b.amount || 0), 0);
    const totalSpent = budgets.reduce((sum, b: any) => sum + (b.spent || 0), 0);
    const totalRemaining = budgets.reduce((sum, b: any) => sum + (b.remaining || 0), 0);

    const percentageUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    return {
      period,
      totalBudget,
      totalSpent,
      totalRemaining,
      percentageUsed, // <- ВАЖЛИВО: цього поля не вистачало
      budgets: budgets.map((b: any) => ({
        _id: b._id,
        name: b.name,
        categoryId: b.categoryId,
        amount: b.amount,
        spent: b.spent,
        remaining: b.remaining,
        percentageUsed: b.amount > 0 ? (b.spent / b.amount) * 100 : 0,
        currency: b.currency,
        period: b.period,
        alertEnabled: b.alertEnabled,
        alertThreshold: b.alertThreshold,
      })),
    };
  }

  async recalculateBudgetSpent(budgetId: string, userId: string): Promise<void> {
    const budget = await this.budgetModel.findById(budgetId);
    if (!budget) return;

    const categoryId = budget.categoryId.toString();
    const period = budget.period;

    // Получаем транзакции для этой категории и периода
    const { total } = await this.transactionsService.getTransactionsByCategoryAndPeriod(
      userId,
      categoryId,
      period,
    );

    budget.spent = total;
    budget.remaining = budget.amount - total;
    await budget.save();
  }

  async recalculateAllBudgets(userId: string): Promise<void> {
    const budgets = await this.budgetModel.find({ userId: new Types.ObjectId(userId) });
    
    for (const budget of budgets) {
      await this.recalculateBudgetSpent(budget._id.toString(), userId);
    }
  }
}