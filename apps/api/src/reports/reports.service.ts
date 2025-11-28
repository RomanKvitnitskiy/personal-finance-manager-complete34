import { Injectable } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { BudgetsService } from '../budgets/budgets.service';

@Injectable()
export class ReportsService {
  constructor(
    private transactionsService: TransactionsService,
    private budgetsService: BudgetsService,
  ) {}

  /**
   * Коротке резюме для дашборда (поточний місяць)
   */
  async getDashboardSummary(userId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const [monthlyStats, recentTransactions, currentBudgets] = await Promise.all([
      this.transactionsService.getStatistics(userId, startOfMonth, endOfMonth),
      this.transactionsService.getRecentTransactions(userId, 5),
      this.budgetsService.getCurrentBudgets(userId),
    ]);

    const budgetSummary = {
      totalBudget: currentBudgets.reduce((sum, b: any) => sum + (b.amount || 0), 0),
      totalSpent: currentBudgets.reduce((sum, b: any) => sum + (b.spent || 0), 0),
      totalRemaining: currentBudgets.reduce((sum, b: any) => sum + (b.remaining || 0), 0),
    };

    return {
      period: {
        start: startOfMonth,
        end: endOfMonth,
        label: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
      },
      income: monthlyStats.income,
      expenses: monthlyStats.expenses,
      balance: monthlyStats.balance,
      budgets: budgetSummary,
      recentTransactions,
      topCategories: monthlyStats.byCategory
        .slice()
        .sort((a: any, b: any) => b.total - a.total)
        .slice(0, 5),
    };
  }

  /**
   * Тренди по місяцях (півроку / рік і т.д.)
   */
  async getMonthlyTrends(userId: string, months: number = 6) {
    const trends = [];
    const now = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const stats = await this.transactionsService.getTotalsByPeriod(userId, year, month);

      trends.push({
        period: date.toISOString().slice(0, 7),
        label: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
        income: stats.income,
        expenses: stats.expenses,
        balance: stats.balance,
        transactionCount: stats.transactionCount,
      });
    }

    return trends;
  }

  /**
   * Розбивка доходів/витрат по категоріях за період
   */
  async getCategoryBreakdown(userId: string, startDate: Date, endDate: Date) {
    const stats = await this.transactionsService.getStatistics(userId, startDate, endDate);

    const incomeCategories = stats.byCategory
      .filter((c: any) => c.income > 0)
      .sort((a: any, b: any) => b.income - a.income);

    const expenseCategories = stats.byCategory
      .filter((c: any) => c.expenses > 0)
      .sort((a: any, b: any) => b.expenses - a.expenses);

    return {
      period: { start: startDate, end: endDate },
      income: {
        total: stats.income,
        categories: incomeCategories,
      },
      expenses: {
        total: stats.expenses,
        categories: expenseCategories,
      },
    };
  }

  /**
   * Порівняння по місяцях всередині року
   */
  async getYearlyComparison(userId: string, year: number) {
    const months = [];

    for (let month = 1; month <= 12; month++) {
      const stats = await this.transactionsService.getTotalsByPeriod(userId, year, month);
      const date = new Date(year, month - 1, 1);

      months.push({
        month,
        label: date.toLocaleString('default', { month: 'short' }),
        income: stats.income,
        expenses: stats.expenses,
        balance: stats.balance,
      });
    }

    const yearTotal = months.reduce(
      (acc, m) => ({
        income: acc.income + m.income,
        expenses: acc.expenses + m.expenses,
        balance: acc.balance + m.balance,
      }),
      { income: 0, expenses: 0, balance: 0 },
    );

    return {
      year,
      months,
      total: yearTotal,
      averageMonthly: {
        income: yearTotal.income / 12,
        expenses: yearTotal.expenses / 12,
        balance: yearTotal.balance / 12,
      },
    };
  }

  /**
   * Перформанс бюджетів за період
   */
  async getBudgetPerformance(userId: string, period: string) {
    const summary = await this.budgetsService.getBudgetSummary(userId, period);
    const budgets = summary.budgets || [];

    const performance = budgets.map((budget: any) => {
      const percentageUsed =
        budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
      const threshold = budget.alertThreshold ?? 80;

      const status =
        percentageUsed >= 100
          ? 'exceeded'
          : percentageUsed >= threshold
          ? 'warning'
          : 'good';

      return {
        budgetId: budget._id,
        name: budget.name,
        category: budget.categoryId,
        amount: budget.amount,
        spent: budget.spent,
        remaining: budget.remaining,
        percentageUsed: Math.round(percentageUsed * 100) / 100,
        status,
        alertThreshold: threshold,
      };
    });

    return {
      period,
      budgets: performance,
      summary: {
        total: performance.length,
        exceeded: performance.filter((p) => p.status === 'exceeded').length,
        warning: performance.filter((p) => p.status === 'warning').length,
        good: performance.filter((p) => p.status === 'good').length,
        totalBudget: summary.totalBudget,
        totalSpent: summary.totalSpent,
        totalRemaining: summary.totalRemaining,
        percentageUsed: summary.percentageUsed,
      },
    };
  }

  /**
   * Інсайти й рекомендації по використанню бюджету,
   * з урахуванням доходів/витрат/категорій/бюджетів.
   */
  async getInsights(userId: string, period?: string) {
    const now = new Date();

    const periodStr = period || now.toISOString().slice(0, 7); // YYYY-MM
    const [year, month] = periodStr.split('-').map(Number);

    const startOfPeriod = new Date(year, month - 1, 1);
    const endOfPeriod = new Date(year, month, 0, 23, 59, 59, 999);

    const [stats, budgetPerformance] = await Promise.all([
      this.transactionsService.getStatistics(userId, startOfPeriod, endOfPeriod),
      this.getBudgetPerformance(userId, periodStr),
    ]);

    const savingsRate =
      stats.income > 0 ? (stats.balance / stats.income) * 100 : 0;

    const warnings: string[] = [];
    const opportunities: string[] = [];
    const suggestions: string[] = [];

    // 1. Базові попередження
    if (stats.balance < 0) {
      warnings.push(
        'Ви витрачаєте більше, ніж заробляєте за цей період. ' +
          'Перегляньте найбільші категорії витрат та спробуйте зменшити їх частку.',
      );
    } else if (savingsRate < 5) {
      warnings.push(
        'Рівень заощаджень менше 5% від доходів. ' +
          'Спробуйте виділяти хоча б 10–15% на заощадження щомісяця.',
      );
    }

    // 2. Топ-категорія витрат
    const topExpense = stats.byCategory
      .filter((c: any) => c.expenses > 0)
      .sort((a: any, b: any) => b.expenses - a.expenses)[0];

    if (topExpense && stats.expenses > 0) {
      const share = (topExpense.expenses / stats.expenses) * 100;
      if (share >= 25) {
        warnings.push(
          `Категорія «${topExpense.categoryName}» займає приблизно ${share.toFixed(
            1,
          )}% усіх витрат. ` +
            'Подумайте, чи можна оптимізувати витрати в цій категорії.',
        );
      }
    }

    // 3. Перевищені бюджети
    const exceededBudgets = budgetPerformance.budgets.filter(
      (b: any) => b.status === 'exceeded',
    );
    const warningBudgets = budgetPerformance.budgets.filter(
      (b: any) => b.status === 'warning',
    );

    for (const b of exceededBudgets) {
      suggestions.push(
        `Бюджет «${b.name}» вже перевищено. ` +
          'На наступний місяць або збільшіть ліміт, або зменште витрати в цій категорії.',
      );
    }

    for (const b of warningBudgets) {
      suggestions.push(
        `Бюджет «${b.name}» використано на ${b.percentageUsed.toFixed(
          1,
        )}%. ` +
          'Тримайте під контролем витрати до кінця місяця, щоб не вийти за ліміт.',
      );
    }

    // 4. Позитивні можливості
    if (savingsRate >= 10) {
      opportunities.push(
        `Ви відкладаєте близько ${savingsRate.toFixed(
          1,
        )}% від доходу. Це сильний результат — можна подумати про інвестиції або фінансову подушку.`,
      );
    }

    if (stats.transactionCount <= 10 && stats.expenses > 0) {
      opportunities.push(
        'Невелика кількість транзакцій — можна ще детальніше категоризувати витрати, ' +
          'щоб краще розуміти, куди йдуть гроші.',
      );
    }

    // 5. Якщо немає даних
    if (stats.transactionCount === 0) {
      suggestions.push(
        'За цей період немає жодної транзакції. Додайте доходи та витрати, щоб отримати повну аналітику.',
      );
    }

    return {
      period: {
        value: periodStr,
        start: startOfPeriod,
        end: endOfPeriod,
        label: new Date(year, month - 1, 1).toLocaleString('default', {
          month: 'long',
          year: 'numeric',
        }),
      },
      keyNumbers: {
        income: stats.income,
        expenses: stats.expenses,
        balance: stats.balance,
        savingsRate: Number.isFinite(savingsRate)
          ? Math.round(savingsRate * 10) / 10
          : 0,
        transactionCount: stats.transactionCount,
      },
      warnings,
      opportunities,
      suggestions,
    };
  }
}