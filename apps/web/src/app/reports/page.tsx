'use client';

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AlertTriangle, Lightbulb, Target } from 'lucide-react';

const COLORS = ['#4f46e5', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];

interface TrendPoint {
  period: string;
  label: string;
  income: number;
  expenses: number;
  balance: number;
  transactionCount: number;
}

interface CategoryBreakdown {
  period: { start: string; end: string };
  income: {
    total: number;
    categories: Array<any>;
  };
  expenses: {
    total: number;
    categories: Array<any>;
  };
}

interface BudgetPerformance {
  period: string;
  budgets: Array<{
    budgetId: string;
    name: string;
    category: any;
    amount: number;
    spent: number;
    remaining: number;
    percentageUsed: number;
    status: 'good' | 'warning' | 'exceeded';
    alertThreshold: number;
  }>;
  summary: {
    total: number;
    exceeded: number;
    warning: number;
    good: number;
    totalBudget: number;
    totalSpent: number;
    totalRemaining: number;
    percentageUsed: number;
  };
}

interface Insights {
  period: {
    value: string;
    start: string;
    end: string;
    label: string;
  };
  keyNumbers: {
    income: number;
    expenses: number;
    balance: number;
    savingsRate: number;
    transactionCount: number;
  };
  warnings: string[];
  opportunities: string[];
  suggestions: string[];
}

function getCurrentPeriod(): string {
  const now = new Date();
  return now.toISOString().slice(0, 7); // YYYY-MM
}

function formatPeriodLabel(period: string): string {
  const [year, month] = period.split('-').map(Number);
  const d = new Date(year, month - 1, 1);
  return d.toLocaleString('default', { month: 'long', year: 'numeric' });
}

export default function ReportsPage() {
  const [monthsRange, setMonthsRange] = useState(6);
  const [period, setPeriod] = useState(getCurrentPeriod());

  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryBreakdown | null>(null);
  const [budgetPerf, setBudgetPerf] = useState<BudgetPerformance | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadingPeriod, setLoadingPeriod] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // дата-діапазон для категорій (весь місяць, який вибраний)
  const periodRange = useMemo(() => {
    const [year, month] = period.split('-').map(Number);
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);
    return { start, end };
  }, [period]);

  useEffect(() => {
    // тренди за останні N місяців
    const fetchTrends = async () => {
      try {
        const res = await api.get('/reports/trends', {
          params: { months: monthsRange },
        });
        setTrends(res.data);
      } catch (err) {
        console.error('Failed to fetch trends:', err);
        setError('Не вдалося завантажити тренди.');
      }
    };

    fetchTrends();
  }, [monthsRange]);

  useEffect(() => {
    const fetchPeriodData = async () => {
      setLoading(true);
      setLoadingPeriod(true);
      setError(null);

      try {
        const [categoryRes, budgetRes, insightsRes] = await Promise.all([
          api.get('/reports/category-breakdown', {
            params: {
              startDate: periodRange.start.toISOString(),
              endDate: periodRange.end.toISOString(),
            },
          }),
          api.get('/reports/budget-performance', {
            params: { period },
          }),
          api.get('/reports/insights', {
            params: { period },
          }),
        ]);

        setCategoryData(categoryRes.data);
        setBudgetPerf(budgetRes.data);
        setInsights(insightsRes.data);
      } catch (err) {
        console.error('Failed to fetch reports:', err);
        setError('Не вдалося завантажити дані звітів.');
      } finally {
        setLoading(false);
        setLoadingPeriod(false);
      }
    };

    fetchPeriodData();
  }, [period, periodRange.start, periodRange.end]);

  const handlePrevMonth = () => {
    const [y, m] = period.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    setPeriod(d.toISOString().slice(0, 7));
  };

  const handleNextMonth = () => {
    const [y, m] = period.split('-').map(Number);
    const d = new Date(y, m, 1);
    const next = d.toISOString().slice(0, 7);
    const current = getCurrentPeriod();
    if (next <= current) {
      setPeriod(next);
    }
  };

  const isCurrentPeriod = period === getCurrentPeriod();

  if (loading && !insights && !categoryData && !budgetPerf) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
            <p className="text-gray-600">Завантаження звітів…</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header + period controls */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Звіти та аналітика
            </h1>
            <p className="text-gray-600 mt-1">
              Детальний аналіз доходів, витрат і бюджетів з персональними порадами.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {/* Range selector */}
            <div className="inline-flex rounded-md border border-gray-300 bg-white shadow-sm">
              {[3, 6, 12].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthsRange(m)}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    monthsRange === m
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-700 hover:bg-gray-50'
                  } ${m === 3 ? 'rounded-l-md' : ''} ${
                    m === 12 ? 'rounded-r-md' : ''
                  }`}
                >
                  {m} міс.
                </button>
              ))}
            </div>

            {/* Month selector */}
            <div className="inline-flex items-center rounded-md border border-gray-300 bg-white px-2 py-1 shadow-sm">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900"
              >
                ‹
              </button>
              <span className="px-3 text-sm font-medium text-gray-900">
                {formatPeriodLabel(period)}
              </span>
              <button
                type="button"
                disabled={isCurrentPeriod}
                onClick={handleNextMonth}
                className={`px-2 py-1 text-sm ${
                  isCurrentPeriod
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                ›
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Key numbers + quick stats */}
        {insights && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Дохід за період
              </p>
              <p className="mt-2 text-2xl font-semibold text-emerald-600">
                {formatCurrency(insights.keyNumbers.income || 0)}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Витрати за період
              </p>
              <p className="mt-2 text-2xl font-semibold text-red-600">
                {formatCurrency(insights.keyNumbers.expenses || 0)}
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Баланс
              </p>
              <p
                className={`mt-2 text-2xl font-semibold ${
                  (insights.keyNumbers.balance || 0) >= 0
                    ? 'text-emerald-600'
                    : 'text-red-600'
                }`}
              >
                {formatCurrency(insights.keyNumbers.balance || 0)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Заощадження: {insights.keyNumbers.savingsRate.toFixed(1)}%
              </p>
            </div>
            <div className="card">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Транзакцій
              </p>
              <p className="mt-2 text-2xl font-semibold text-gray-900">
                {insights.keyNumbers.transactionCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Період: {insights.period.label}
              </p>
            </div>
          </div>
        )}

        {/* Monthly Trends */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Динаміка по місяцях
            </h2>
            <p className="text-xs text-gray-500">
              Останні {monthsRange} місяців
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <RechartsTooltip
                  formatter={(value: any) => formatCurrency(Number(value) || 0)}
                />
                <Legend />
                <Bar dataKey="income" fill="#10b981" name="Дохід" />
                <Bar dataKey="expenses" fill="#ef4444" name="Витрати" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        {categoryData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Доходи за категоріями
              </h2>
              {categoryData.income.categories.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData.income.categories}
                        dataKey="income"
                        nameKey="categoryName"
                        cx="50%"
                        cy="50%"
                        outerRadius={110}
                        label
                      >
                        {categoryData.income.categories.map(
                          (entry: any, index: number) => (
                            <Cell
                              key={`income-cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ),
                        )}
                      </Pie>
                      <RechartsTooltip
                        formatter={(value: any) =>
                          formatCurrency(Number(value) || 0)
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-12">
                  Немає даних по доходах за цей період
                </p>
              )}
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Витрати за категоріями
              </h2>
              {categoryData.expenses.categories.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData.expenses.categories}
                        dataKey="expenses"
                        nameKey="categoryName"
                        cx="50%"
                        cy="50%"
                        outerRadius={110}
                        label
                      >
                        {categoryData.expenses.categories.map(
                          (entry: any, index: number) => (
                            <Cell
                              key={`expense-cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ),
                        )}
                      </Pie>
                      <RechartsTooltip
                        formatter={(value: any) =>
                          formatCurrency(Number(value) || 0)
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-12">
                  Немає даних по витратах за цей період
                </p>
              )}
            </div>
          </div>
        )}

        {/* Budget performance */}
        {budgetPerf && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Використання бюджетів
              </h2>
              <p className="text-xs text-gray-500">
                Використано:{' '}
                {budgetPerf.summary.percentageUsed
                  ? budgetPerf.summary.percentageUsed.toFixed(1)
                  : 0}
                %
              </p>
            </div>

            {budgetPerf.budgets.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                На цей період бюджети не налаштовані.
              </p>
            ) : (
              <div className="space-y-3">
                {budgetPerf.budgets.map((b) => {
                  const statusColor =
                    b.status === 'exceeded'
                      ? 'bg-red-100 text-red-800'
                      : b.status === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800';

                  const barColor =
                    b.status === 'exceeded'
                      ? 'bg-red-500'
                      : b.status === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-emerald-500';

                  return (
                    <div
                      key={b.budgetId}
                      className="flex flex-col gap-1 rounded-md border border-gray-200 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">
                            {b.name}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusColor}`}
                          >
                            {b.status === 'exceeded'
                              ? 'Перевищено'
                              : b.status === 'warning'
                              ? 'Майже ліміт'
                              : 'Ок'}
                          </span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {formatCurrency(b.spent)} / {formatCurrency(b.amount)}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-2">
                        <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className={barColor}
                            style={{
                              width: `${Math.min(b.percentageUsed, 130)}%`,
                              height: '100%',
                            }}
                          />
                        </div>
                        <span className="w-14 text-right text-xs text-gray-600">
                          {b.percentageUsed.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Insights: warnings / opportunities / suggestions */}
        {insights && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h3 className="text-sm font-semibold text-gray-900">
                  Ризики та попередження
                </h3>
              </div>
              {insights.warnings.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Критичних попереджень немає — так тримати!
                </p>
              ) : (
                <ul className="space-y-2 text-sm text-gray-700 list-disc list-inside">
                  {insights.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-semibold text-gray-900">
                  Можливості
                </h3>
              </div>
              {insights.opportunities.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Немає специфічних рекомендацій — усе виглядає збалансовано.
                </p>
              ) : (
                <ul className="space-y-2 text-sm text-gray-700 list-disc list-inside">
                  {insights.opportunities.map((o, idx) => (
                    <li key={idx}>{o}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-semibold text-gray-900">
                  Що можна покращити вже зараз
                </h3>
              </div>
              {insights.suggestions.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Система не знайшла конкретних точок для покращення на цей період.
                </p>
              ) : (
                <ul className="space-y-2 text-sm text-gray-700 list-disc list-inside">
                  {insights.suggestions.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}