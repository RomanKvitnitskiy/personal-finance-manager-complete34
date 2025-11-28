'use client';

import { useState } from 'react';
import { Transaction, deleteTransaction } from '@/lib/api/transactions';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface TransactionListProps {
  items: Transaction[];
  onEdit?: (tx: Transaction) => void;
  onChanged?: () => void;
}

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function TransactionList({ items, onEdit, onChanged }: TransactionListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasData = items.length > 0;

  async function handleDelete(id: string) {
    if (!confirm('Удалить эту транзакцию?')) return;

    setError(null);
    setDeletingId(id);
    try {
      await deleteTransaction(id);
      onChanged?.();
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'Ошибка удаления');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {!hasData && (
        <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
          Транзакции пока не добавлены.
        </div>
      )}

      {hasData && (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-500">Дата</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500">
                  Категория
                </th>
                <th className="px-4 py-2 text-left font-medium text-gray-500">
                  Описание
                </th>
                <th className="px-4 py-2 text-right font-medium text-gray-500">
                  Сумма
                </th>
                <th className="px-4 py-2 text-right font-medium text-gray-500">
                  Действия
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {items.map((tx) => {
                const isExpense = tx.type === 'expense';
                const cat =
                  typeof tx.categoryId === 'string'
                    ? null
                    : (tx.categoryId as any);

                return (
                  <tr key={tx._id}>
                    <td className="px-4 py-2 text-gray-700">
                      {format(new Date(tx.date), 'd MMM yyyy', { locale: ru })}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        {cat?.icon && (
                          <span className="text-base" aria-hidden>
                            {cat.icon}
                          </span>
                        )}
                        <span className="text-gray-800">
                          {cat?.name || 'Без категории'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-gray-600 max-w-xs truncate">
                      {tx.description || '—'}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <span
                        className={
                          isExpense ? 'text-red-600 font-medium' : 'text-emerald-600 font-medium'
                        }
                      >
                        {isExpense ? '-' : '+'}{' '}
                        {formatCurrency(tx.amount, tx.currency)}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="inline-flex items-center gap-2">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            className="text-xs text-indigo-600 hover:text-indigo-800"
                          >
                            Изменить
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(tx._id)}
                          disabled={deletingId === tx._id}
                          className="text-xs text-red-600 hover:text-red-800 disabled:opacity-60"
                        >
                          {deletingId === tx._id ? 'Удаление…' : 'Удалить'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}