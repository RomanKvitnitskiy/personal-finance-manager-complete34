'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Loader } from '@/components/ui/Loader';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';

type FamilyOverview = {
  period: string;
  currency: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  byMember: {
    memberId: string;
    name: string;
    totalExpense: number;
    percentage: number;
  }[];
  byCategory: {
    categoryId: string;
    name: string;
    totalExpense: number;
    percentage: number;
  }[];
  trend: {
    date: string;
    income: number;
    expense: number;
  }[];
};

export default function FamilyAnalyticsPage() {
  const params = useParams();
  const { token } = useAuthStore();
  const familyId = params?.id as string;

  const [overview, setOverview] = useState<FamilyOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = async () => {
    if (!token || !familyId) return;
    try {
      setLoading(true);
      const res = await api.get(`/reports/family/${familyId}/overview`, {
        params: { period },
      });
      setOverview(res.data);
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося завантажити аналітику сімʼї.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [token, familyId, period]);

  if (loading) {
    return (
      <div className="p-6 flex justify-center">
        <Loader />
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="p-6 text-sm text-red-600">
        {error || 'Дані аналітики недоступні.'}
      </div>
    );
  }

  const currency = overview.currency || 'USD';

  return (
    <div className="p-6 space-y-6">
      {/* Фільтри */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-gray-900">Аналітика сімейного бюджету</h1>
        <div className="flex items-center gap-2">
          <input
            type="month"
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
          <Button size="sm" variant="secondary" onClick={fetchOverview}>
            Оновити
          </Button>
        </div>
      </div>

      {/* Основні показники */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Сукупний дохід"
          value={overview.totalIncome}
          currency={currency}
          variant="green"
        />
        <StatCard
          label="Сукупні витрати"
          value={overview.totalExpense}
          currency={currency}
          variant="red"
        />
        <StatCard
          label="Баланс періоду"
          value={overview.balance}
          currency={currency}
          variant={overview.balance >= 0 ? 'green' : 'red'}
        />
      </div>

      {/* Розподіл по учасниках і категоріях */}
      <div className="grid gap-4 md:grid-cols-2">
        <MembersDistribution overview={overview} />
        <CategoriesDistribution overview={overview} />
      </div>

      {/* Тренд за днями/тижнями */}
      <TrendChart overview={overview} />
    </div>
  );
}

function StatCard({
  label,
  value,
  currency,
  variant,
}: {
  label: string;
  value: number;
  currency: string;
  variant: 'green' | 'red';
}) {
  const color =
    variant === 'green'
      ? 'text-emerald-600 bg-emerald-50 border-emerald-100'
      : 'text-red-600 bg-red-50 border-red-100';

  return (
    <div className={`rounded-lg border ${color} px-4 py-3`}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-semibold">
        {value.toFixed(2)} <span className="text-xs font-normal text-gray-500">{currency}</span>
      </p>
    </div>
  );
}

function MembersDistribution({ overview }: { overview: FamilyOverview }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
      <h2 className="text-sm font-semibold text-gray-900 mb-3">Розподіл витрат по учасниках</h2>
      {overview.byMember.length === 0 ? (
        <p className="text-xs text-gray-500">
          За обраний період витрат не зафіксовано.
        </p>
      ) : (
        <div className="space-y-2">
          {overview.byMember.map((m) => (
            <div key={m.memberId}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-700">{m.name}</span>
                <span className="text-gray-500">
                  {m.totalExpense.toFixed(2)} ({m.percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full"
                  style={{ width: `${Math.min(m.percentage, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CategoriesDistribution({ overview }: { overview: FamilyOverview }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
      <h2 className="text-sm font-semibold text-gray-900 mb-3">Розподіл витрат по категоріях</h2>
      {overview.byCategory.length === 0 ? (
        <p className="text-xs text-gray-500">
          Немає витрат по категоріях за цей період.
        </p>
      ) : (
        <div className="space-y-2">
          {overview.byCategory.map((c) => (
            <div key={c.categoryId}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-700">{c.name}</span>
                <span className="text-gray-500">
                  {c.totalExpense.toFixed(2)} ({c.percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${Math.min(c.percentage, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TrendChart({ overview }: { overview: FamilyOverview }) {
  if (!overview.trend || overview.trend.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Динаміка за період</h2>
        <p className="text-xs text-gray-500">
          Дані по тренду ще не зібрані. Додайте кілька транзакцій у цьому періоді.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
      <h2 className="text-sm font-semibold text-gray-900 mb-3">Динаміка доходів та витрат</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead>
            <tr className="text-gray-500">
              <th className="py-1 pr-3 text-left font-medium">Дата</th>
              <th className="py-1 px-3 text-right font-medium">Дохід</th>
              <th className="py-1 px-3 text-right font-medium">Витрати</th>
            </tr>
          </thead>
          <tbody>
            {overview.trend.map((t) => (
              <tr key={t.date} className="border-t border-gray-100">
                <td className="py-1.5 pr-3 text-gray-600">
                  {new Date(t.date).toLocaleDateString()}
                </td>
                <td className="py-1.5 px-3 text-right text-emerald-600">
                  {t.income.toFixed(2)}
                </td>
                <td className="py-1.5 px-3 text-right text-red-600">
                  {t.expense.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}