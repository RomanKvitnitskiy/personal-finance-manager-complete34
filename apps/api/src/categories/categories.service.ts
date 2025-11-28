import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectModel(Category.name) private categoryModel: Model<Category>) {
    this.initializeDefaultCategories();
  }

  private async initializeDefaultCategories() {
    const count = await this.categoryModel.countDocuments({ isDefault: true });
    if (count === 0) {
      const defaultCategories = [
        // Income categories
        { name: 'Salary', type: 'income', icon: '💼', color: '#10b981', isDefault: true },
        { name: 'Freelance', type: 'income', icon: '💻', color: '#3b82f6', isDefault: true },
        { name: 'Investment', type: 'income', icon: '📈', color: '#8b5cf6', isDefault: true },
        { name: 'Gift', type: 'income', icon: '🎁', color: '#ec4899', isDefault: true },
        { name: 'Other Income', type: 'income', icon: '💰', color: '#14b8a6', isDefault: true },

        // Expense categories
        { name: 'Food & Dining', type: 'expense', icon: '🍔', color: '#ef4444', isDefault: true },
        { name: 'Groceries', type: 'expense', icon: '🛒', color: '#f59e0b', isDefault: true },
        { name: 'Transportation', type: 'expense', icon: '🚗', color: '#3b82f6', isDefault: true },
        { name: 'Shopping', type: 'expense', icon: '🛍️', color: '#ec4899', isDefault: true },
        { name: 'Entertainment', type: 'expense', icon: '🎬', color: '#8b5cf6', isDefault: true },
        { name: 'Bills & Utilities', type: 'expense', icon: '📄', color: '#6366f1', isDefault: true },
        { name: 'Healthcare', type: 'expense', icon: '🏥', color: '#14b8a6', isDefault: true },
        { name: 'Education', type: 'expense', icon: '📚', color: '#06b6d4', isDefault: true },
        { name: 'Travel', type: 'expense', icon: '✈️', color: '#0ea5e9', isDefault: true },
        { name: 'Housing', type: 'expense', icon: '🏠', color: '#84cc16', isDefault: true },
        { name: 'Insurance', type: 'expense', icon: '🛡️', color: '#22c55e', isDefault: true },
        { name: 'Savings', type: 'expense', icon: '🏦', color: '#10b981', isDefault: true },
        { name: 'Other Expense', type: 'expense', icon: '💸', color: '#64748b', isDefault: true },
      ];

      await this.categoryModel.insertMany(defaultCategories);
    }
  }

  async create(userId: string, createCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = new this.categoryModel({
      ...createCategoryDto,
      userId,
      isDefault: false,
    });
    return category.save();
  }

  async findAll(userId: string): Promise<Category[]> {
    return this.categoryModel.find({
      $or: [{ userId }, { isDefault: true }],
    }).sort({ type: 1, name: 1 }).exec();
  }

  async findByType(userId: string, type: 'income' | 'expense'): Promise<Category[]> {
    return this.categoryModel.find({
      $or: [{ userId }, { isDefault: true }],
      type,
    }).sort({ name: 1 }).exec();
  }

  async findById(id: string, userId: string): Promise<Category> {
    return this.categoryModel.findOne({
      _id: id,
      $or: [{ userId }, { isDefault: true }],
    }).exec();
  }

  async update(id: string, userId: string, updateData: Partial<Category>): Promise<Category> {
    return this.categoryModel.findOneAndUpdate(
      { _id: id, userId, isDefault: false },
      { $set: updateData },
      { new: true },
    ).exec();
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.categoryModel.findOneAndDelete({
      _id: id,
      userId,
      isDefault: false,
    }).exec();
  }
}
