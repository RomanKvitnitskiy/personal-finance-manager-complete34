'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

type Budget = {
  _id: string;
  name: string;
  description?: string;
  period: 'monthly' | 'weekly' | 'yearly';
  category?: string;
  familyId?: string;
  currency: string;
  limit: number;
  spent: number;
  startDate?: string;
  endDate?: string;
};

export function BudgetCard({
  budget,
  onUpdated,
  onDeleted,
}: {
  budget: Budget;
  onUpdated?: () => void;
  onDeleted?: () => void;
}) {
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const progress = budget.limit > 0 ? Math.min((budget.spent / budget.limit) * 100, 999) : 0;
  const isOver = budget.spent > budget.limit;

  const handleDelete = async () => {
    if (!token) return;
    if (!confirm('Видалити цей бюджет? Цю дію не можна скасувати.')) return;

    try {
      setLoading(true);
      setError(null);
      await api.delete(`/budgets/${budget._id}`);
      onDeleted?.();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося видалити бюджет.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{budget.name}</h3>
          {budget.description && (
            <p className="mt-1 text-xs text-gray-500">{budget.description}</p>
          )}
          <p className="mt-1 text-[11px] text-gray-400">
            Період: {budget.period === 'monthly'
              ? 'Місячний'
              : budget.period === 'weekly'
              ? 'Тижневий'
              : 'Річний'}
          </p>
          {budget.category && (
            <p className="text-[11px] text-gray-400">
              Категорія: <span className="font-medium text-gray-600">{budget.category}</span>
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Ліміт</p>
          <p className="text-sm font-semibold text-gray-900">
            {budget.limit.toFixed(2)}{' '}
            <span className="text-[11px] font-normal text-gray-500">{budget.currency}</span>
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-gray-600">
          <span>Витрачено</span>
          <span>
            {budget.spent.toFixed(2)} / {budget.limit.toFixed(2)} {budget.currency}
          </span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${
              isOver ? 'bg-red-500' : progress > 80 ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <p
          className={`text-[11px] mt-1 ${
            isOver ? 'text-red-600' : progress > 80 ? 'text-amber-600' : 'text-emerald-600'
          }`}
        >
          {isOver
            ? 'Перевищено ліміт!'
            : progress > 80
            ? 'Ви наближаєтесь до ліміту'
            : 'Ви у безпечній зоні'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-[11px] rounded px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2 mt-auto">
        {/* Місце для кнопки "Редагувати", якщо вже є BudgetForm в модалці */}
        <Button
          size="sm"
          variant="ghost"
          onClick={handleDelete}
          disabled={loading}
        >
          Видалити
        </Button>
      </div>
    </div>
  );
}