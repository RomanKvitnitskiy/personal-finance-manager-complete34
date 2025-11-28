'use client';

import { useEffect, useMemo, useState } from 'react';
import { Transaction, TransactionType, createTransaction, updateTransaction } from '@/lib/api/transactions';
import { fetchCategories } from '@/lib/api/categories'; // предполагаю, что уже есть
import { useRouter } from 'next/navigation';

type Currency = 'USD' | 'EUR' | 'UAH';

interface TransactionFormProps {
  mode: 'create' | 'edit';
  initialData?: Transaction;
  onSuccess?: (tx: Transaction) => void;
  onCancel?: () => void;
}

interface Category {
  _id: string;
  name: string;
  icon?: string;
  color?: string;
  type?: string;
}

export function TransactionForm({ mode, initialData, onSuccess, onCancel }: TransactionFormProps) {
  const router = useRouter();
  const [amount, setAmount] = useState(initialData?.amount ?? 0);
  const [type, setType] = useState<TransactionType>(initialData?.type ?? 'expense');
  const [date, setDate] = useState(
    initialData
      ? initialData.date.slice(0, 10)
      : new Date().toISOString().slice(0, 10),
  );
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [currency, setCurrency] = useState<Currency>(
    (initialData?.currency as Currency) ?? 'USD',
  );
  const [categoryId, setCategoryId] = useState<string>(
    typeof initialData?.categoryId === 'string'
      ? initialData.categoryId
      : (initialData?.categoryId as any)?._id ?? '',
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = mode === 'create' ? 'Новая транзакция' : 'Редактирование транзакции';

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchCategories();
        if (mounted) setCategories(data);
      } catch (e) {
        if (mounted) setError('Не удалось загрузить категории');
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const incomeCategories = useMemo(
    () => categories.filter((c) => c.type === 'income'),
    [categories],
  );
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type !== 'income'),
    [categories],
  );

  const availableCategories = type === 'income' ? incomeCategories : expenseCategories;

  useEffect(() => {
    // если выбрана неправильная категория при смене типа - сбросить
    if (categoryId && !availableCategories.find((c) => c._id === categoryId)) {
      setCategoryId('');
    }
  }, [type, availableCategories, categoryId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!amount || amount <= 0) {
      setError('Сумма должна быть больше нуля');
      return;
    }
    if (!categoryId) {
      setError('Выберите категорию');
      return;
    }
    if (!date) {
      setError('Укажите дату');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        amount: Number(amount),
        type,
        date,
        description: description.trim() || undefined,
        categoryId,
        currency,
      };

      let tx: Transaction;
      if (mode === 'create') {
        tx = await createTransaction(payload);
      } else {
        if (!initialData?._id) {
          throw new Error('ID транзакции не найден');
        }
        tx = await updateTransaction(initialData._id, payload);
      }

      onSuccess?.(tx);
      router.refresh();
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'Ошибка при сохранении транзакции');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">{title}</h2>

      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Сумма
          </label>
          <div className="relative rounded-md shadow-sm">
            <input
              type="number"
              step="0.01"
              min="0"
              className="block w-full rounded-md border-gray-300 pr-20 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              value={amount || ''}
              onChange={(e) => setAmount(parseFloat(e.target.value))}
            />
            <div className="absolute inset-y-0 right-0 flex items-center">
              <select
                className="h-full rounded-r-md border-transparent bg-transparent py-0 pl-2 pr-7 text-gray-500 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="UAH">UAH</option>
              </select>
            </div>
          </div>
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Тип
          </label>
          <div className="inline-flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`px-4 py-2 text-sm font-medium border ${
                type === 'expense'
                  ? 'bg-red-100 text-red-700 border-red-300'
                  : 'bg-white text-gray-700 border-gray-300'
              } rounded-l-md`}
            >
              Расход
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`px-4 py-2 text-sm font-medium border-t border-b ${
                type === 'income'
                  ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                  : 'bg-white text-gray-700 border-gray-300'
              } rounded-r-md`}
            >
              Доход
            </button>
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Дата
          </label>
          <input
            type="date"
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Категория
          </label>
          <select
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Выберите категорию</option>
            {availableCategories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.icon ? `${category.icon} ` : ''}
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Описание (необязательно)
        </label>
        <textarea
          rows={2}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Отмена
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Сохранение...' : 'Сохранить'}
        </button>
      </div>
    </form>
  );
}