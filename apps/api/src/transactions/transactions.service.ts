import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction } from './schemas/transaction.schema';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

interface CategoryInfo {
  _id: Types.ObjectId;
  name: string;
  icon?: string;
  color?: string;
  type?: string;
}

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<Transaction>,
  ) {}

  async create(userId: string, createTransactionDto: CreateTransactionDto): Promise<Transaction> {
    const transaction = new this.transactionModel({
      ...createTransactionDto,
      userId: new Types.ObjectId(userId),
      categoryId: new Types.ObjectId(createTransactionDto.categoryId),
      date: new Date(createTransactionDto.date),
    });

    const savedTransaction = await transaction.save();
    return savedTransaction.populate('categoryId', 'name icon color type');
  }

  async findAll(
    userId: string,
    filters?: {
      type?: 'income' | 'expense';
      categoryId?: string;
      startDate?: Date;
      endDate?: Date;
      familyId?: string;
      limit?: number;
      skip?: number;
    },
  ): Promise<Transaction[]> {
    const query: any = {
      $or: [{ userId: new Types.ObjectId(userId) }],
    };

    if (filters?.familyId) {
      query.$or.push({ familyId: new Types.ObjectId(filters.familyId) });
    }

    if (filters?.type) {
      query.type = filters.type;
    }

    if (filters?.categoryId) {
      query.categoryId = new Types.ObjectId(filters.categoryId);
    }

    if (filters?.startDate || filters?.endDate) {
      query.date = {};
      if (filters.startDate) {
        query.date.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.date.$lte = filters.endDate;
      }
    }

    let queryBuilder = this.transactionModel
      .find(query)
      .populate('categoryId', 'name icon color type')
      .sort({ date: -1, createdAt: -1 });

    if (filters?.skip) {
      queryBuilder = queryBuilder.skip(filters.skip);
    }

    if (filters?.limit) {
      queryBuilder = queryBuilder.limit(filters.limit);
    }

    return queryBuilder.exec();
  }

  async findById(id: string, userId: string): Promise<Transaction> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid transaction ID');
    }

    const transaction = await this.transactionModel
      .findById(id)
      .populate('categoryId', 'name icon color type')
      .exec();

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.userId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return transaction;
  }

  async update(id: string, userId: string, updateTransactionDto: UpdateTransactionDto): Promise<Transaction> {
    const transaction = await this.findById(id, userId);

    Object.assign(transaction, updateTransactionDto);

    if (updateTransactionDto.categoryId) {
      transaction.categoryId = new Types.ObjectId(updateTransactionDto.categoryId) as any;
    }

    if (updateTransactionDto.date) {
      transaction.date = new Date(updateTransactionDto.date);
    }

    const savedTransaction = await transaction.save();
    return savedTransaction.populate('categoryId', 'name icon color type');
  }

  async delete(id: string, userId: string): Promise<void> {
    const transaction = await this.findById(id, userId);
    await transaction.deleteOne();
  }

  async getStatistics(userId: string, startDate: Date, endDate: Date) {
    const transactions = await this.findAll(userId, { startDate, endDate });

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expenses;

    const byCategory = transactions.reduce((acc, t) => {
      const category = t.categoryId as unknown as CategoryInfo | undefined;

      const categoryId = category?._id?.toString() || 'uncategorized';
      const categoryName = category?.name || 'Uncategorized';

      if (!acc[categoryId]) {
        acc[categoryId] = {
          categoryId,
          categoryName,
          icon: category?.icon || '📁',
          color: category?.color || '#6366f1',
          income: 0,
          expenses: 0,
          total: 0,
          count: 0,
        };
      }

      if (t.type === 'income') {
        acc[categoryId].income += t.amount;
      } else {
        acc[categoryId].expenses += t.amount;
      }

      acc[categoryId].total += t.amount;
      acc[categoryId].count += 1;

      return acc;
    }, {} as Record<string, {
      categoryId: string;
      categoryName: string;
      icon: string;
      color: string;
      income: number;
      expenses: number;
      total: number;
      count: number;
    }>);

    return {
      income,
      expenses,
      balance,
      transactionCount: transactions.length,
      byCategory: Object.values(byCategory).sort((a, b) => b.total - a.total),
    };
  }

  async getRecentTransactions(userId: string, limit: number = 10): Promise<Transaction[]> {
    return this.transactionModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('categoryId', 'name icon color type')
      .sort({ date: -1, createdAt: -1 })
      .limit(limit)
      .exec();
  }

  async getTotalsByPeriod(userId: string, year: number, month?: number) {
    const startDate = month 
      ? new Date(year, month - 1, 1)
      : new Date(year, 0, 1);

    const endDate = month
      ? new Date(year, month, 0, 23, 59, 59, 999)
      : new Date(year, 11, 31, 23, 59, 59, 999);

    return this.getStatistics(userId, startDate, endDate);
  }

  async countTransactions(userId: string, filters?: any): Promise<number> {
    const query: any = {
      $or: [{ userId: new Types.ObjectId(userId) }],
    };

    if (filters?.type) {
      query.type = filters.type;
    }

    if (filters?.categoryId) {
      query.categoryId = new Types.ObjectId(filters.categoryId);
    }

    if (filters?.startDate || filters?.endDate) {
      query.date = {};
      if (filters.startDate) {
        query.date.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.date.$lte = filters.endDate;
      }
    }

    return this.transactionModel.countDocuments(query).exec();
  }

  async getTransactionsByCategoryAndPeriod(
    userId: string,
    categoryId: string,
    period: string,
  ): Promise<{ total: number; transactions: Transaction[] }> {
    const [year, month] = period.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const transactions = await this.findAll(userId, {
      categoryId,
      startDate,
      endDate,
      type: 'expense',
    });

    const total = transactions.reduce((sum, t) => sum + t.amount, 0);

    return { total, transactions };
  }
}