'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export function FamilyForm({
  onCreated,
  onCancel,
}: {
  onCreated?: () => void;
  onCancel?: () => void;
}) {
  const { token } = useAuthStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'UAH'>('UAH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !name) return;

    try {
      setLoading(true);
      setError(null);
      await api.post('/family', { name, description, currency });
      setName('');
      setDescription('');
      onCreated?.();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Не вдалося створити сімʼю.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Назва сімʼї
        </label>
        <input
          type="text"
          className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Наприклад, Наша родина"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Опис (необовʼязково)
        </label>
        <textarea
          className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
          rows={3}
          placeholder="Коротко опишіть для чого ця сімейна група."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Основна валюта
        </label>
        <select
          className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          value={currency}
          onChange={(e) => setCurrency(e.target.value as 'USD' | 'EUR' | 'UAH')}
        >
          <option value="UAH">UAH — Гривня</option>
          <option value="USD">USD — Долар</option>
          <option value="EUR">EUR — Євро</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
            Скасувати
          </Button>
        )}
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? 'Створюємо...' : 'Створити'}
        </Button>
      </div>
    </form>
  );
}