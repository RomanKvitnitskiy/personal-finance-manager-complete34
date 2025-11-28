'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

type BudgetFormProps = {
  mode: 'create' | 'edit';
  defaultValues?: Partial<{
    _id: string;
    familyId: string;
    name: string;
    description?: string;
    period: 'monthly' | 'weekly' | 'yearly';
    category?: string;
    currency: string;
    limit: number;
    startDate?: string;
    endDate?: string;
  }>;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function BudgetForm({
  mode,
  defaultValues,
  onSuccess,
  onCancel,
}: BudgetFormProps) {
  const { token } = useAuthStore();
  const [name, setName] = useState(defaultValues?.name ?? '');
  const [description, setDescription] = useState(defaultValues?.description ?? '');
  const [period, setPeriod] = useState<'monthly' | 'weekly' | 'yearly'>(
    defaultValues?.period ?? 'monthly',
  );
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'UAH'>(
    (defaultValues?.currency as any) ?? 'UAH',
  );
  const [limit, setLimit] = useState<number>(defaultValues?.limit ?? 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !defaultValues?.familyId) return;

    try {
      setLoading(true);
      setError(null);

      const payload = {
        familyId: defaultValues.familyId,
        name,
        description,
        period,
        currency,
        limit: Number(limit),
        startDate: defaultValues.startDate,
        endDate: defaultValues.endDate,
      };

      if (mode === 'create') {
        await api.post('/budgets', payload);
      } else if (mode === 'edit' && defaultValues._id) {
        await api.patch(`/budgets/${defaultValues._id}`, payload);
      }

      onSuccess?.();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося зберегти бюджет.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* поля форми — спрощено */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Назва бюджету</label>
        <input
          type="text"
          className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Опис</label>
        <textarea
          className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-1">
          <label className="block text-xs font-medium text-gray-700 mb-1">Період</label>
          <select
            className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={period}
            onChange={(e) => setPeriod(e.target.value as any)}
          >
            <option value="monthly">Місячний</option>
            <option value="weekly">Тижневий</option>
            <option value="yearly">Річний</option>
          </select>
        </div>

        <div className="col-span-1">
          <label className="block text-xs font-medium text-gray-700 mb-1">Валюта</label>
          <select
            className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as any)}
          >
            <option value="UAH">UAH</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </div>

        <div className="col-span-1">
          <label className="block text-xs font-medium text-gray-700 mb-1">Ліміт</label>
          <input
            type="number"
            min={0}
            step={0.01}
            className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={limit}
            onChange={(e) => setLimit(parseFloat(e.target.value))}
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-[11px] rounded px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" size="sm" variant="secondary" onClick={onCancel}>
            Скасувати
          </Button>
        )}
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? 'Зберігаємо...' : mode === 'create' ? 'Створити' : 'Зберегти'}
        </Button>
      </div>
    </form>
  );
}