import { Injectable } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { BudgetsService } from '../budgets/budgets.service';

interface ExpenseCategory {
  categoryName: string;
  expenses: number;
}

@Injectable()
export class AiService {
  constructor(
    private transactionsService: TransactionsService,
    private budgetsService: BudgetsService,
  ) {}

  async getInsights(userId: string) {
    // Placeholder for AI insights
    // In production, this would use ML models or AI APIs

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const stats = await this.transactionsService.getStatistics(userId, startOfMonth, now);

    const insights = [];

    // Simple rule-based insights
    if (stats.expenses > stats.income) {
      insights.push({
        type: 'warning',
        title: 'Spending Alert',
        message: `Your expenses (${stats.expenses}) exceed your income (${stats.income}) this month.`,
        suggestion: 'Consider reviewing your budget and reducing non-essential expenses.',
        icon: '⚠️',
      });
    }

    if (stats.balance > 0) {
      insights.push({
        type: 'success',
        title: 'Positive Balance',
        message: `Great job! You have a positive balance of ${stats.balance} this month.`,
        suggestion: 'Consider saving or investing this surplus.',
        icon: '✅',
      });
    }

    // Category-based insights
    // Приводим тип к ExpenseCategory, чтобы избежать ошибок TS
    const topExpenseCategory = (stats.byCategory as ExpenseCategory[])
      .filter((c) => c.expenses > 0)
      .sort((a, b) => b.expenses - a.expenses)[0];

    if (topExpenseCategory) {
      insights.push({
        type: 'info',
        title: 'Top Spending Category',
        message: `Your highest spending is in ${topExpenseCategory.categoryName} (${topExpenseCategory.expenses}).`,
        suggestion: 'Review if this aligns with your financial goals.',
        icon: '📊',
      });
    }

    return {
      insights,
      generatedAt: new Date(),
      disclaimer: 'These are automated insights. For personalized financial advice, consult a professional.',
    };
  }

  async getRecommendations(userId: string) {
    // Placeholder for AI recommendations
    const budgets = await this.budgetsService.getCurrentBudgets(userId);

    const recommendations = [
      {
        type: 'savings',
        title: 'Build Emergency Fund',
        description: 'Aim to save 3-6 months of expenses for emergencies.',
        priority: 'high',
        icon: '🏦',
      },
      {
        type: 'budget',
        title: 'Review Monthly Budgets',
        description: 'Regularly review and adjust your budgets based on spending patterns.',
        priority: 'medium',
        icon: '📋',
      },
      {
        type: 'tracking',
        title: 'Track Daily Expenses',
        description: 'Record all transactions to get accurate financial insights.',
        priority: 'medium',
        icon: '📝',
      },
    ];

    if (budgets.length === 0) {
      recommendations.unshift({
        type: 'budget',
        title: 'Create Your First Budget',
        description: 'Start by creating budgets for your main expense categories.',
        priority: 'high',
        icon: '🎯',
      });
    }

    return {
      recommendations,
      generatedAt: new Date(),
    };
  }

  async predictExpenses(userId: string) {
    // Placeholder for expense prediction
    // In production, use time series forecasting

    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const lastMonthStats = await this.transactionsService.getStatistics(userId, lastMonth, lastMonthEnd);

    return {
      predictedExpenses: Math.round(lastMonthStats.expenses * 1.05), // Simple 5% increase
      confidence: 'low',
      basedOn: 'previous month data',
      disclaimer: 'This is a simple prediction. Actual expenses may vary.',
    };
  }
}